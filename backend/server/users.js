const bodyParser = require("body-parser");
const express = require("express");
const Users = require("../data/users");
const scopes = require("../data/users/scopes");
const VerifyToken = require("../middleware/token");
const cookieParser = require("cookie-parser");

const UsersRouter = (io) => {
  let router = express();

  router.use(bodyParser.json({ limit: "100mb" }));
  router.use(bodyParser.urlencoded({ limit: "100mb", extended: true }));
  router.use(cookieParser());
  router.use(VerifyToken);

  router.route("/perfil").get(
    Users.autorize([scopes.Admin, scopes.Gestor, scopes.Utilizador]),
    function (req, res, next) {
      Users.findUserById(req.id)
        .then((user) => {
          res.status(200).send({ data: user });
          next();
        })
        .catch((err) => {
          res.status(404).send(err);
          next();
        });
    }
  );

  // cada utilizador autenticado muda apenas a sua própria password (o id vem do token)
  router.route("/perfil/password").put(
    Users.autorize([scopes.Admin, scopes.Gestor, scopes.Utilizador]),
    function (req, res) {
      const { currentPassword, newPassword } = req.body;

      if (typeof currentPassword !== "string" || typeof newPassword !== "string" || !currentPassword) {
        return res.status(400).send({ message: "Preenche a palavra-passe atual e a nova" });
      }

      if (newPassword.length < 6) {
        return res.status(400).send({ message: "A nova palavra-passe tem de ter pelo menos 6 caracteres" });
      }

      Users.changePassword(req.id, currentPassword, newPassword)
        .then(() => res.status(200).send({ message: "Palavra-passe alterada" }))
        .catch((err) => {
          const message = typeof err === "string" ? err : "Não foi possível alterar a palavra-passe";
          res.status(400).send({ message });
        });
    }
  );

  router.route("/:userId/approve").put(
    Users.autorize([scopes.Admin]),
    function (req, res, next) {
      Users.update(req.params.userId, { status: "active" })
        .then((user) => {
          res.status(200).send({ message: "Utilizador aprovado", user });
          next();
        })
        .catch((err) => {
          res.status(404).send(err);
          next();
        });
    }
  );

  router.route("/:userId").put(
    Users.autorize([scopes.Admin]),
    function (req, res, next) {
      Users.update(req.params.userId, req.body)
        .then((user) => {
          res.status(200).send(user);
          next();
        })
        .catch((err) => {
          res.status(404).send(err);
          next();
        });
    }
  );

  router
    .route("")
    .post(Users.autorize([scopes.Admin]), function (req, res, next) {
      let body = req.body;
      Users.create({ ...body, status: body.status || "active" })
        .then((user) => {
          if (io) io.sockets.emit("admin_notifications", { message: "Add user", key: "User" });
          res.status(201).send(user);
          next();
        })
        .catch((err) => {
          console.log(err);
          res.status(400).send(err);
          next();
        });
    })
    .get(Users.autorize([scopes.Admin]), function (req, res, next) {
      const pageLimit = req.query.limit ? parseInt(req.query.limit) : 10;
      const pageSkip = req.query.skip ? pageLimit * parseInt(req.query.skip) : 0;
      req.pagination = { limit: pageLimit, skip: pageSkip };

      Users.findAll({ pagination: req.pagination })
        .then((data) => {
          res.status(200).send({ auth: true, ...data });
          next();
        })
        .catch((err) => {
          console.log(err.message);
          res.status(500).send(err);
          next();
        });
    });

  return router;
};

module.exports = UsersRouter;