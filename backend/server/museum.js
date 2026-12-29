const bodyParser = require("body-parser");
const express = require("express");
const cookieParser = require("cookie-parser");
const Museum = require("../data/museum");
const Users = require("../data/users");
const scopes = require("../data/users/scopes");
const VerifyToken = require("../middleware/token");

function MuseumRouter() {
  let router = express();

  router.use(bodyParser.json({ limit: "100mb" }));

  const auth = [cookieParser(), VerifyToken];

  router
    .route("/")
    // público: dados do museu
    .get(function (req, res) {
      Museum.find()
        .then((museum) => {
          if (!museum) return res.status(404).send({ message: "Museum not found" });
          res.status(200).send(museum);
        })
        .catch((err) => res.status(500).send({ message: err }));
    })
    // só o Administrador configura o museu
    .post(auth, Users.autorize([scopes.Admin]), function (req, res) {
      Museum.create(req.body)
        .then((result) => res.status(201).send(result))
        .catch((err) => res.status(500).send({ message: err }));
    });

  // só o Administrador edita os dados do museu
  router.route("/:museumId").put(auth, Users.autorize([scopes.Admin]), function (req, res) {
    Museum.update(req.params.museumId, req.body)
      .then((museum) => res.status(200).send(museum))
      .catch((err) => res.status(500).send({ message: err }));
  });

  return router;
}

module.exports = MuseumRouter;
