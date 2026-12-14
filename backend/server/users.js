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

  router
    .route("")
    .post(Users.autorize([scopes.Admin]), function (req, res, next) {
      let body = req.body;

      Users.create({
        ...body,
        status: body.status || "active",
      })
        .then((user) => {
          if (io) {
            io.sockets.emit("admin_notifications", {
              message: "Add user",
              key: "User",
            });
          }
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
      const pageSkip = req.query.skip
        ? pageLimit * parseInt(req.query.skip)
        : 0;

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

  router
    .route("/:userId/approve")
    .put(Users.autorize([scopes.Admin]), function (req, res, next) {
      let userId = req.params.userId;

      Users.update(userId, { status: "active" })
        .then((user) => {
          res.status(200).send({ message: "Utilizador aprovado", user });
          next();
        })
        .catch((err) => {
          res.status(404).send(err);
          next();
        });
    });

  router
    .route("/:userId")
    .put(Users.autorize([scopes.Admin]), function (req, res, next) {
      let userId = req.params.userId;
      let body = req.body;

      Users.update(userId, body)
        .then((user) => {
          res.status(200).send(user);
          next();
        })
        .catch((err) => {
          res.status(404).send(err);
          next();
        });
    });

  router
    .route("/perfil")
    .get(
      Users.autorize([scopes.Admin, scopes.Gestor, scopes.Utilizador]),
      function (req, res, next) {
        let userId = req.id;

        Users.findUserById(userId)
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

  return router;
};

module.exports = UsersRouter;
