const bodyParser = require("body-parser");
const express = require("express");
const cookieParser = require("cookie-parser");
const Routes = require("../data/route");
const Users = require("../data/users");
const VerifyToken = require("../middleware/token");
const pagination = require("../middleware/pagination");
const scopes = require("../data/users/scopes");
const Points = require("../data/pointOfInterest");
const Sessions = require("../data/visitorSession");

function RouteRouter() {
  let router = express();

  router.use(bodyParser.json({ limit: "100mb" }));
  router.use(bodyParser.urlencoded({ limit: "100mb", extended: true }));

  const auth = [cookieParser(), VerifyToken];
  const backoffice = Users.autorize([scopes.Admin, scopes.Gestor, scopes.Utilizador]);

  // backoffice: todos os percursos (também rascunhos) — ANTES de /:routeId
  router.route("/backoffice").get(auth, backoffice, pagination, function (req, res) {
    Routes.findAll(req.pagination, { custom: false })
      .then((result) => res.status(200).send(result))
      .catch((err) => res.status(500).send({ message: err }));
  });

  router.route("/backoffice/:routeId").get(auth, backoffice, function (req, res) {
    Routes.find(req.params.routeId)
      .then((route) => {
        if (!route) return res.status(404).send({ message: "Route not found" });
        res.status(200).send(route);
      })
      .catch((err) => res.status(500).send({ message: err }));
  });



  router.route("/custom").post(function (req, res) {
    const { session, name, points } = req.body;

    if (!session || !name || !Array.isArray(points) || points.length === 0) {
      return res.status(400).send({ message: "Indica o nome e escolhe pelo menos um ponto" });
    }

    Sessions.find(session)
      .then((visit) => {
        if (!visit) return res.status(404).send({ message: "Sessão não encontrada" });

        return Promise.all(points.map((id) => Points.find(id))).then((found) => {
          if (found.some((point) => !point || !point.published)) {
            return res.status(400).send({ message: "Há pontos inválidos ou não publicados" });
          }

          return Routes.create({
            name, description: "Percurso personalizado",
            points, published: true, custom: true, session,
          }).then((result) => res.status(201).send(result));
        });
      })
      .catch((err) => res.status(500).send({ message: err }));
  });


  router
    .route("/")
    // público: só os publicados
    .get(pagination, function (req, res) {
      Routes.findAll(req.pagination, { published: true, custom: false })
        .then((result) => res.status(200).send(result))
        .catch((err) => res.status(500).send({ message: err }));
    })
    .post(auth, backoffice, function (req, res) {
      let body = req.body;
      // o Utilizador só cria rascunhos
      if (req.roleUser === scopes.Utilizador) body.published = false;

      Routes.create(body)
        .then((result) => res.status(201).send(result))
        .catch((err) => res.status(500).send({ message: err }));
    });

  router
    .route("/:routeId")
    // público: percurso por id (com os pontos preenchidos)
    .get(function (req, res) {
      Routes.find(req.params.routeId)
        .then((route) => {
          if (!route || !route.published) {
            return res.status(404).send({ message: "Route not found" });
          }
          res.status(200).send(route);
        })
        .catch((err) => res.status(500).send({ message: err }));
    })
    .put(auth, backoffice, function (req, res) {
      Routes.find(req.params.routeId)
        .then((route) => {
          if (!route) return res.status(404).send({ message: "Route not found" });

          const body = { ...req.body };

          // o Utilizador não pode publicar nem alterar percursos publicados
          if (req.roleUser === scopes.Utilizador) {
            if (route.published) {
              return res.status(403).send({
                message: "Só o Gestor ou o Administrador podem alterar percursos publicados.",
              });
            }
            body.published = false;
          }

          return Routes.update(req.params.routeId, body).then((updated) =>
            res.status(200).send(updated)
          );
        })
        .catch((err) => res.status(500).send({ message: err }));
    })
    .delete(auth, Users.autorize([scopes.Admin]), function (req, res) {
      Routes.remove(req.params.routeId)
        .then(() => res.status(204).send())
        .catch((err) => res.status(500).send({ message: err }));
    });

  return router;
}

module.exports = RouteRouter;
