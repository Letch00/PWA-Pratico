const bodyParser = require("body-parser");
const express = require("express");
const cookieParser = require("cookie-parser");
const Surveys = require("../data/survey");
const Users = require("../data/users");
const VerifyToken = require("../middleware/token");
const pagination = require("../middleware/pagination");
const scopes = require("../data/users/scopes");

function SurveyRouter() {
  let router = express();

  router.use(bodyParser.json({ limit: "100mb" }));
  router.use(bodyParser.urlencoded({ limit: "100mb", extended: true }));

  const auth = [cookieParser(), VerifyToken];

  router
    .route("/")
    // visitante envia a avaliação (uma por sessão)
    .post(function (req, res) {
      Surveys.create(req.body)
        .then((result) => res.status(201).send(result))
        .catch((err) => res.status(500).send({ message: err }));
    })
    // Gestor/Admin: todas as respostas
    .get(auth, Users.autorize([scopes.Admin, scopes.Gestor]), pagination, function (req, res) {
      Surveys.findAll(req.pagination)
        .then((result) => res.status(200).send(result))
        .catch((err) => res.status(500).send({ message: err }));
    });

  return router;
}

module.exports = SurveyRouter;