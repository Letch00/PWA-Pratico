const express = require("express");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");

const Orders = require("../data/order");
const Products = require("../data/product");
const ProductModel = require("../data/product/product");
const Users = require("../data/users");

const VerifyToken = require("../middleware/token");
const VerifyVisitorSession = require("../middleware/visitorSession");
const pagination = require("../middleware/pagination");
const scopes = require("../data/users/scopes");

const STATUS_LABEL = {
  confirmed: "Pedido registado",
  ready: "Pronta para levantamento",
  delivered: "Entregue",
};

function OrderRouter(io) {
  const router = express.Router();

  router.use(express.json());

  const auth = [cookieParser(), VerifyToken];
  const manage = Users.autorize([scopes.Admin, scopes.Gestor]);

  // Criar encomenda
  router.post(
    "/session/:sessionId",
    VerifyVisitorSession,
    async (req, res) => {
      const { customerName, customerEmail, items } = req.body;

      if (
        !customerName ||
        !customerEmail ||
        !/^\S+@\S+\.\S+$/.test(customerEmail)
      ) {
        return res.status(400).send({
          message: "Indica um nome e um email válido."
        });
      }

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).send({
          message: "O carrinho está vazio."
        });
      }

      const quantities = new Map();

      for (const item of items) {
        if (
          !mongoose.Types.ObjectId.isValid(item.product) ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1
        ) {
          return res.status(400).send({
            message: "Artigo ou quantidade inválida."
          });
        }

        const id = String(item.product);

        quantities.set(
          id,
          (quantities.get(id) || 0) + item.quantity
        );
      }

      const reserved = [];

      try {
        const orderItems = [];
        let total = 0;

        for (const [productId, quantity] of quantities.entries()) {
          const product = await ProductModel.findOneAndUpdate(
            {
              _id: productId,
              published: true,
              stock: { $gte: quantity }
            },
            {
              $inc: { stock: -quantity }
            },
            { new: true }
          );

          if (!product) {
            const current = await Products.find(productId);

            throw new Error(
              current
                ? `Stock insuficiente ou produto indisponível: ${current.name}.`
                : "Produto não encontrado."
            );
          }

          reserved.push({ productId, quantity });

          const unitPrice = Number(product.price);

          total += unitPrice * quantity;

          orderItems.push({
            product: product._id,
            name: product.name,
            unitPrice,
            quantity
          });
        }

        const result = await Orders.create({
          session: req.visitorSession._id,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim().toLowerCase(),
          items: orderItems,
          total: Number(total.toFixed(2)),
          paid: true,
          status: "confirmed"
        });

        if (io) {
          io.emit("admin_notifications", {
            message: "Nova encomenda recebida",
            key: "Order"
          });
        }

        return res.status(201).send(result);

      } catch (err) {
        await Promise.all(
          reserved.map(({ productId, quantity }) =>
            ProductModel.updateOne(
              { _id: productId },
              { $inc: { stock: quantity } }
            )
          )
        );

        return res.status(400).send({
          message: err.message || "Não foi possível criar a encomenda."
        });
      }
    }
  );

  // Consultar encomendas do visitante
  router.get(
    "/session/:sessionId",
    VerifyVisitorSession,
    async (req, res) => {
      try {
        const orders = await Orders.findBySession(
          req.visitorSession._id
        );

        res.status(200).send(orders);

      } catch (err) {
        res.status(500).send({
          message: "Não foi possível carregar as encomendas."
        });
      }
    }
  );

  // Consultar todas as encomendas
  router.get(
    "/",
    auth,
    manage,
    pagination,
    async (req, res) => {
      try {
        const filter = {};

        const allowed = [
          "confirmed",
          "ready",
          "delivered"
        ];

        if (
          req.query.status &&
          allowed.includes(req.query.status)
        ) {
          filter.status = req.query.status;
        }

        if (req.query.from || req.query.to) {
          filter.createdAt = {};

          if (req.query.from) {
            const from = new Date(req.query.from);

            if (Number.isNaN(from.getTime())) {
              return res.status(400).send({
                message: "Data inicial inválida."
              });
            }

            from.setHours(0, 0, 0, 0);
            filter.createdAt.$gte = from;
          }

          if (req.query.to) {
            const to = new Date(req.query.to);

            if (Number.isNaN(to.getTime())) {
              return res.status(400).send({
                message: "Data final inválida."
              });
            }

            to.setHours(23, 59, 59, 999);
            filter.createdAt.$lte = to;
          }
        }

        const result = await Orders.findAll(
          req.pagination,
          filter
        );

        res.status(200).send(result);

      } catch (err) {
        res.status(500).send({
          message: "Não foi possível carregar as encomendas."
        });
      }
    }
  );

  // Alterar estado da encomenda
  router.put(
    "/:orderId",
    auth,
    manage,
    async (req, res) => {
      const validStatus = [
        "confirmed",
        "ready",
        "delivered"
      ];
console.log("[order] param io:", !!io, "app io:", !!req.app.get("io"));

      if (!validStatus.includes(req.body.status)) {
        return res.status(400).send({
          message: "Estado inválido."
        });
      }

      if (!mongoose.Types.ObjectId.isValid(req.params.orderId)) {
        return res.status(400).send({
          message: "Identificador de encomenda inválido."
        });
      }

      try {
        const before = await Orders.find(req.params.orderId);

        if (!before) {
          return res.status(404).send({
            message: "Encomenda não encontrada."
          });
        }

        const order = await Orders.update(
          req.params.orderId,
          { status: req.body.status }
        );

        if (io && before.status !== order.status) {
          io.emit("order_status_changed", {
            orderId: order._id,
            sessionId: order.session,
            status: order.status,
            message: `Encomenda #${String(order._id).slice(-6).toUpperCase()} — ${STATUS_LABEL[order.status] || order.status}`,
          });
        }

        res.status(200).send(order);

      } catch (err) {
        res.status(500).send({
          message: "Não foi possível atualizar a encomenda."
        });
      }
    }
  );

  return router;
}

module.exports = OrderRouter;