const bodyParser = require("body-parser");
const express = require("express");
const cookieParser = require("cookie-parser");
const Orders = require("../data/order");
const Products = require("../data/product");
const Users = require("../data/users");
const VerifyToken = require("../middleware/token");
const pagination = require("../middleware/pagination");
const scopes = require("../data/users/scopes");

function OrderRouter(io) {
  let router = express();

  router.use(bodyParser.json({ limit: "100mb" }));
  router.use(bodyParser.urlencoded({ limit: "100mb", extended: true }));

  const auth = [cookieParser(), VerifyToken];

  router
    .route("/")
    // visitante cria a encomenda
    .post(function (req, res) {
      const { session, customerName, customerEmail, items } = req.body;

      // 1) validar o que veio no pedido
      if (!session || !customerName || !customerEmail) {
        return res.status(400).send({ message: "Faltam a sessão, o nome ou o email" });
      }

      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).send({ message: "A encomenda não tem artigos" });
      }

      for (const item of items) {
        if (!item.product || !Number.isInteger(item.quantity) || item.quantity < 1) {
          return res.status(400).send({ message: "Quantidade inválida" });
        }
      }

      // 2) ir buscar cada produto à BD (o preço e o nome vêm do servidor, não do pedido)
      Promise.all(items.map((item) => Products.find(item.product)))
        .then((products) => {
          let total = 0;
          const orderItems = [];

          for (let i = 0; i < items.length; i++) {
            const product = products[i];
            const quantity = items[i].quantity;

            if (!product || !product.published) {
              return res.status(400).send({ message: "Produto indisponível" });
            }

            if (quantity > product.stock) {
              return res.status(400).send({
                message: `Stock insuficiente para ${product.name} (restam ${product.stock})`,
              });
            }

            total += product.price * quantity;
            orderItems.push({
              product: product._id,
              name: product.name,
              unitPrice: product.price,
              quantity: quantity,
            });
          }

          // 3) criar a encomenda (pagamento simulado: fica paga) e descontar o stock
          return Orders.create({
            session,
            customerName,
            customerEmail,
            items: orderItems,
            total: Number(total.toFixed(2)),
            paid: true,
          }).then((result) =>
            Promise.all(
              products.map((product, i) =>
                Products.update(product._id, { stock: product.stock - items[i].quantity })
              )
            ).then(() => {
              io.sockets.emit("admin_notifications", {
                message: "New order",
                key: "Order",
              });
              res.status(201).send(result);
            })
          );
        })
        .catch((err) => res.status(500).send({ message: err }));
    })
    // Gestor/Admin: todas (?status=ready)
    .get(auth, Users.autorize([scopes.Admin, scopes.Gestor]), pagination, function (req, res) {
      let filter = {};
      if (req.query.status) filter.status = req.query.status;

      Orders.findAll(req.pagination, filter)
        .then((result) => res.status(200).send(result))
        .catch((err) => res.status(500).send({ message: err }));
    });

  // visitante: encomendas da sua sessão
  router.route("/session/:sessionId").get(function (req, res) {
    Orders.findBySession(req.params.sessionId)
      .then((orders) => res.status(200).send(orders))
      .catch((err) => res.status(500).send({ message: err }));
  });

  // Gestor/Admin muda o estado (confirmed -> ready -> delivered)
  router
    .route("/:orderId")
    .put(auth, Users.autorize([scopes.Admin, scopes.Gestor]), function (req, res) {
      const validStatus = ["confirmed", "ready", "delivered"];

      if (!validStatus.includes(req.body.status)) {
        return res.status(400).send({ message: "Estado inválido" });
      }

      Orders.update(req.params.orderId, { status: req.body.status })
        .then((order) => {
          if (!order) return res.status(404).send({ message: "Order not found" });

          if (req.body.status === "ready") {
            io.sockets.emit("order_ready", { orderId: order._id });
          }
          res.status(200).send(order);
        })
        .catch((err) => res.status(500).send({ message: err }));
    });

  return router;
}

module.exports = OrderRouter;