const bodyParser = require("body-parser");
const express = require("express");
const cookieParser = require("cookie-parser");
const Rooms = require("../data/room");
const Users = require("../data/users");
const scopes = require("../data/users/scopes");
const VerifyToken = require("../middleware/token");
const pagination = require("../middleware/pagination");

function RoomRouter() {
  let router = express();

  router.use(bodyParser.json({ limit: "100mb" }));
  router.use(bodyParser.urlencoded({ limit: "100mb", extended: true }));

  const auth = [cookieParser(), VerifyToken];

  router
    .route("/")
    .get(pagination, function (req, res) {
      Rooms.findAll(req.pagination)
        .then((result) => res.status(200).send(result))
        .catch((err) => res.status(500).send({ message: err }));
    })
    .post(
      auth,
      Users.autorize([scopes.Admin, scopes.Gestor, scopes.Utilizador]),
      function (req, res) {
        Rooms.create(req.body)
          .then((result) => res.status(201).send(result))
          .catch((err) => res.status(500).send({ message: err }));
      }
    );

  router
    .route("/:roomId")
    .get(function (req, res) {
      Rooms.find(req.params.roomId)
        .then((room) => {
          if (!room) return res.status(404).send({ message: "Room not found" });
          res.status(200).send(room);
        })
        .catch((err) => res.status(500).send({ message: err }));
    })
    .put(auth, Users.autorize([scopes.Admin, scopes.Gestor]), function (req, res) {
      Rooms.update(req.params.roomId, req.body)
        .then((room) => res.status(200).send(room))
        .catch((err) => res.status(500).send({ message: err }));
    })
    .delete(auth, Users.autorize([scopes.Admin]), function (req, res) {
      Rooms.remove(req.params.roomId)
        .then(() => res.status(204).send())
        .catch((err) => res.status(500).send({ message: err }));
    });

  return router;
}

module.exports = RoomRouter;