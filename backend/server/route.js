const bodyParser = require("body-parser");
const express = require("express");
const cookieParser = require("cookie-parser");
const Routes = require("../data/route");
const Users = require("../data/users");
const VerifyToken = require("../middleware/token");
const pagination = require("../middleware/pagination");
const scopes = require("../data/users/scopes");

function RouteRouter() {
  let router = express();

  router.use(bodyParser.json({ limit: "100mb" }));
  router.use(bodyParser.urlencoded({ limit: "100mb", extended: true }));

  const auth = [cookieParser(), VerifyToken];

  router
    .route("/")
    // público
    .get(pagination, function (req, res) {
      Routes.findAll(req.pagination, { published: true, custom: false })
        .then((result) => res.status(200).send(result))
        .catch((err) => res.status(500).send({ message: err }));
    })
    // backoffice
    .post(auth, Users.autorize(["admin", "manager", "user"]), function (req, res) {
      let body = req.body;
      // o Utilizador só cria rascunhos
      if (req.roleUser === "user") body.published = false;

      Routes.create(body)
        .then((result) => res.status(201).send(result))
        .catch((err) => res.status(500).send({ message: err }));
    });

  // público: percurso por id (com os pontos já preenchidos)
  router.route("/:routeId").get(function (req, res) {
    Routes.find(req.params.routeId)
      .then((route) => {
        if (!route || !route.published) {
          return res.status(404).send({ message: "Route not found" });
        }
        res.status(200).send(route);
      })
      .catch((err) => res.status(500).send({ message: err }));
  });

  return router;
}

module.exports = RouteRouter;