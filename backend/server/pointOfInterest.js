const bodyParser = require("body-parser");
const express = require("express");
const cookieParser = require("cookie-parser");
const Points = require("../data/pointOfInterest");
const Challenges = require("../data/challenge");
const Users = require("../data/users");
const scopes = require("../data/users/scopes");
const VerifyToken = require("../middleware/token");
const search = require("../middleware/search");
const pagination = require("../middleware/pagination");

function PointRouter() {
  let router = express();

  router.use(bodyParser.json({ limit: "100mb" }));
  router.use(bodyParser.urlencoded({ limit: "100mb", extended: true }));

  const auth = [cookieParser(), VerifyToken];

  // backoffice — ANTES de /:pointId
  router.route("/backoffice").get(
    auth,
    Users.autorize([scopes.Admin, scopes.Gestor, scopes.Utilizador]),
    pagination,
    function (req, res) {
      const { filter, sort } = search(req.query);
      // o Utilizador só vê (e edita) rascunhos
      if (req.roleUser === scopes.Utilizador) filter.published = false;

      Points.findAll({ ...req.pagination, sort }, filter)
        .then((result) => res.status(200).send(result))
        .catch((err) => res.status(500).send({ message: err }));
    }
  );

  router
    .route("/backoffice/:pointId")
    .get(
      auth,
      Users.autorize([scopes.Admin, scopes.Gestor, scopes.Utilizador]),
      function (req, res) {
        Points.find(req.params.pointId)
          .then((point) => {
            if (!point) return res.status(404).send({ message: "Point not found" });
            res.status(200).send(point);
          })
          .catch((err) => res.status(500).send({ message: err }));
      }
    );

  router
    .route("/")
    .get(pagination, function (req, res) {
      const { filter, sort } = search(req.query);
      // os visitantes nunca veem rascunhos
      filter.published = true;

      Points.findAll({ ...req.pagination, sort }, filter)
        .then((result) => res.status(200).send(result))
        .catch((err) => res.status(500).send({ message: err }));
    })
    .post(
      auth,
      Users.autorize([scopes.Admin, scopes.Gestor, scopes.Utilizador]),
      function (req, res) {
        let body = req.body;
        if (req.roleUser === scopes.Utilizador) body.published = false;

        Points.create(body)
          .then((result) => res.status(201).send(result))
          .catch((err) => res.status(500).send({ message: err }));
      }
    );

  router
    .route("/:pointId")
    .get(function (req, res) {
      Points.find(req.params.pointId)
        .then((point) => {
          if (!point || !point.published) {
            return res.status(404).send({ message: "Point not found" });
          }
          res.status(200).send(point);
        })
        .catch((err) => res.status(500).send({ message: err }));
    })
    .put(
      auth,
      Users.autorize([scopes.Admin, scopes.Gestor, scopes.Utilizador]),
      function (req, res) {
        Points.find(req.params.pointId).then((point) => {
          if (!point) return res.status(404).send({ message: "Point not found" });

          const body = { ...req.body };

          // utilizador não pode publicar nem editar pontos já publicados
          if (req.roleUser === scopes.Utilizador) {
            if (point.published) {
              return res.status(403).send({
                message: "Só o Gestor ou o Administrador podem alterar pontos publicados.",
              });
            }
            body.published = false;
          }

          Points.update(req.params.pointId, body)
            .then((updated) => res.status(200).send(updated))
            .catch((err) => res.status(500).send({ message: err }));
        });
      }
    )
    .delete(auth, Users.autorize([scopes.Admin]), function (req, res) {
      Points.remove(req.params.pointId)
        .then(() => res.status(204).send())
        .catch((err) => res.status(500).send({ message: err }));
    });

  // criar um desafio para um ponto de interesse
  router.route("/:pointId/challenges").post(
    auth,
    Users.autorize([scopes.Admin, scopes.Gestor, scopes.Utilizador]),
    function (req, res) {
      const body = { ...req.body, point: req.params.pointId };
      if (req.roleUser === scopes.Utilizador) body.published = false;

      Challenges.create(body)
        .then((result) => res.status(201).send(result))
        .catch((err) => res.status(500).send({ message: err }));
    }
  );

  return router;
}

module.exports = PointRouter;