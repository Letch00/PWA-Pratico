const bodyParser = require("body-parser");
const express = require("express");
const cookieParser = require("cookie-parser");
const Ratings = require("../data/ratings");
const VerifyToken = require("../middleware/token");
const pagination = require("../middleware/pagination");
const Sessions = require("../data/visitorSession");
const Users = require("../data/users");
const scopes = require("../data/users/scopes");

function RatingRouter() {
  let router = express();

  router.use(bodyParser.json({ limit: "100mb" }));
  router.use(bodyParser.urlencoded({ limit: "100mb", extended: true }));

  const auth = [cookieParser(), VerifyToken];

  router
    .route("/")
    // público: lista as avaliações
    .get(pagination, function (req, res) {
      Ratings.findAll(req.pagination)
        .then((result) => res.status(200).send(result))
        .catch((err) => {
          console.error(err);
          res.status(500).send({ message: err });
        });
    })
    // criar avaliação (público — qualquer visitante pode avaliar)
    .post(function (req, res) {
      const { session, score, clarityRating, message } = req.body;

      if (!session) return res.status(400).send({ message: "Falta a sessão de visita" });

      Sessions.find(session)
        .then((visit) => {
          if (!visit) return res.status(404).send({ message: "Sessão não encontrada" });

          if (visit.badges.length === 0) {
            return res.status(403).send({ message: "Só podes avaliar depois de concluíres um percurso" });
          }

          return Ratings.findBySession(session).then((existing) => {
            if (existing) return res.status(409).send({ message: "Esta visita já foi avaliada" });

            return Ratings.create({ session, score, clarityRating, message })
              .then((result) => res.status(201).send(result));
          });
        })
        .catch((err) => res.status(500).send({ message: err }));
    });

  // média das avaliações (tem de vir ANTES de /:ratingId)
  router.route("/average").get(function (req, res) {
    Ratings.average()
      .then((result) => res.status(200).send(result))
      .catch((err) => res.status(500).send({ message: err }));
  });

  // só o Administrador apaga avaliações
  router.route("/:ratingId").delete(auth, Users.autorize([scopes.Admin]), function (req, res) {
    Ratings.remove(req.params.ratingId)
      .then((rating) => {
        if (!rating) return res.status(404).send({ message: "Rating not found" });
        res.status(200).send({ removed: true });
      })
      .catch((err) => res.status(500).send({ message: err }));
  });

  // um rating por id
  router.route("/:ratingId").get(function (req, res) {
    Ratings.find(req.params.ratingId)
      .then((rating) => {
        if (!rating) return res.status(404).send({ message: "Rating not found" });
        res.status(200).send(rating);
      })
      .catch((err) => res.status(500).send({ message: err }));
  });

  return router;
}

module.exports = RatingRouter;