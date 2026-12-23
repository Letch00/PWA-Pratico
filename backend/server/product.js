const bodyParser = require("body-parser");
const express = require("express");
const cookieParser = require("cookie-parser");
const Products = require("../data/product");
const Users = require("../data/users");
const VerifyToken = require("../middleware/token");
const pagination = require("../middleware/pagination");
const scopes = require("../data/users/scopes");

function ProductRouter() {
  let router = express();

  router.use(bodyParser.json({ limit: "100mb" }));
  router.use(bodyParser.urlencoded({ limit: "100mb", extended: true }));

  const auth = [cookieParser(), VerifyToken];
  const manage = Users.autorize([scopes.Admin, scopes.Gestor]);

  // backoffice: todos os produtos (também os não publicados) — ANTES de /:productId
  router.route("/backoffice").get(auth, manage, pagination, function (req, res) {
    Products.findAll(req.pagination)
      .then((result) => res.status(200).send(result))
      .catch((err) => res.status(500).send({ message: err }));
  });

  router.route("/backoffice/:productId").get(auth, manage, function (req, res) {
    Products.find(req.params.productId)
      .then((product) => {
        if (!product) return res.status(404).send({ message: "Product not found" });
        res.status(200).send(product);
      })
      .catch((err) => res.status(500).send({ message: err }));
  });

  router
    .route("/")
    // público: só os produtos publicados
    .get(pagination, function (req, res) {
      Products.findAll(req.pagination, { published: true })
        .then((result) => res.status(200).send(result))
        .catch((err) => res.status(500).send({ message: err }));
    })
    .post(auth, manage, function (req, res) {
      Products.create(req.body)
        .then((result) => res.status(201).send(result))
        .catch((err) => res.status(500).send({ message: err }));
    });

  router
    .route("/:productId")
    .get(function (req, res) {
      Products.find(req.params.productId)
        .then((product) => {
          if (!product || !product.published) {
            return res.status(404).send({ message: "Product not found" });
          }
          res.status(200).send(product);
        })
        .catch((err) => res.status(500).send({ message: err }));
    })
    .put(auth, manage, function (req, res) {
      Products.update(req.params.productId, req.body)
        .then((product) => res.status(200).send(product))
        .catch((err) => res.status(500).send({ message: err }));
    })
    .delete(auth, Users.autorize([scopes.Admin]), function (req, res) {
      Products.remove(req.params.productId)
        .then(() => res.status(204).send())
        .catch((err) => res.status(500).send({ message: err }));
    });

  return router;
}

module.exports = ProductRouter;
