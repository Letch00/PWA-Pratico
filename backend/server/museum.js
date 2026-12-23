const express = require("express");
const Museum = require("../data/museum");

function MuseumRouter() {
  let router = express();

  // público: dados do museu
  router.route("/")
    .get(function (req, res) {
      Museum.find()
        .then((museum) => {
          if (!museum) return res.status(404).send({ message: "Museum not found" });
          res.status(200).send(museum);
        })
        .catch((err) => res.status(500).send({ message: err }));
    })
    .post(function (req, res) {
      Museum.create(req.body)
        .then((result) => res.status(201).send(result))
        .catch((err) => res.status(500).send({ message: err }));
    });

  return router;
}

module.exports = MuseumRouter;
