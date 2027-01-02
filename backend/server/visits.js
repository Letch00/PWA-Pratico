const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

const Sessions = require("../data/visitorSession");
const VisitorSession = require("../data/visitorSession/visitorSession");
const Route = require("../data/route/route");
const Point = require("../data/pointOfInterest/pointOfInterest");
const Challenge = require("../data/challenge/challenge");

const Users = require("../data/users");
const VerifyToken = require("../middleware/token");
const VerifyVisitorSession = require("../middleware/visitorSession");
const scopes = require("../data/users/scopes");

// distinção virtual: todos os pontos visitados E todos os desafios do percurso respondidos
async function awardBadgeIfDone(session) {
  if (!session.route) return false;

  const route = await Route.findById(session.route);
  if (!route) return false;

  const visited = session.visitedPoints.map((id) => id.toString());
  const allVisited = route.points.every((id) => visited.includes(id.toString()));
  if (!allVisited) return false;

  const challenges = await Challenge.find({
    point: { $in: route.points },
    published: true
  }).select("_id");

  const answered = session.answeredChallenges.map((a) => a.challenge.toString());
  const allAnswered = challenges.every((c) => answered.includes(c._id.toString()));

  const hasBadge = session.badges.some(
    (badge) => badge.route.toString() === route._id.toString()
  );

  if (allAnswered && !hasBadge) {
    session.badges.push({ route: route._id });
    await session.save();
    return true;
  }

  return false;
}

function VisitsRouter() {
  const router = express();
  router.use(express.json());

  // Iniciar visita
  router.post("/", async function (req, res) {
    try {
      const result = await Sessions.create();

      res.status(201).send(result);

    } catch (err) {
      res.status(500).send({
        message: "Could not start visit"
      });
    }
  });

  // Estatísticas do dashboard
  router.get(
    "/stats",
    cookieParser(),
    VerifyToken,
    Users.autorize([scopes.Admin, scopes.Gestor]),
    async function (req, res) {
      try {
        const [sessions, orders, surveys] = await Promise.all(
          ["VisitorSession", "Order", "Survey"].map(name =>
            mongoose.model(name)
              .find()
              .select("-token")
              .lean()
          )
        );

        res.status(200).send({
          sessions,
          orders,
          surveys
        });

      } catch (err) {
        res.status(500).send({
          message: "Could not load statistics"
        });
      }
    }
  );

  // Consultar progresso da visita
  router.get("/:sessionId", VerifyVisitorSession, async function (req, res) {
    try {
      const session = await VisitorSession.findById(
        req.params.sessionId
      )
        .populate("route")
        .populate("visitedPoints")
        .populate("answeredChallenges.challenge");

      res.status(200).send({
        session: {
          _id: session._id,
          route: session.route,
          visitedPoints: session.visitedPoints,
          routeCompleted: session.routeCompleted,
          answeredChallenges: session.answeredChallenges,
          totalScore: session.totalScore,
          badges: session.badges
        }
      });

    } catch (err) {
      res.status(500).send({
        message: "Could not load visit progress"
      });
    }
  });

  // Selecionar percurso
  router.post("/:sessionId/route", VerifyVisitorSession, async function (req, res) {
    try {
      const { routeId } = req.body;

      if (!mongoose.Types.ObjectId.isValid(routeId)) {
        return res.status(400).send({
          message: "Invalid route ID"
        });
      }

      const route = await Route.findById(routeId);

      if (!route) {
        return res.status(404).send({
          message: "Route not found"
        });
      }

      // Percursos normais publicados ou personalizados
      // pertencentes à sessão atual
      if (!route.published && !(
        route.custom &&
        route.session &&
        route.session.toString() === req.visitorSession._id.toString()
      )) {
        return res.status(404).send({
          message: "Route not available"
        });
      }

      const session = req.visitorSession;

      if (session.route && session.route.toString() === routeId) {
        return res.status(200).send({
          message: "Route already selected",
          route: session.route
        });
      }

      // o visitante pode mudar de percurso: o progresso recomeça neste percurso,
      // mas os pontos já visitados, a pontuação e as medalhas mantêm-se
      session.route = route._id;
      session.routeCompleted = false;
      session.routeCompletedAt = undefined;
      await session.save();

      res.status(200).send({
        message: "Route selected successfully",
        route: route
      });

    } catch (err) {
      res.status(500).send({
        message: "Could not select route"
      });
    }
  });

  // Marcar ponto de interesse como visitado
  router.post(
    "/:sessionId/points/:pointId",
    VerifyVisitorSession,
    async function (req, res) {
      try {
        const session = req.visitorSession;

        if (!session.route) {
          return res.status(400).send({
            message: "Select a route first"
          });
        }

        const route = await Route.findById(session.route);

        if (!route) {
          return res.status(404).send({
            message: "Route not found"
          });
        }

        const pointId = req.params.pointId;

        if (!route.points.some(
          id => id.toString() === pointId
        )) {
          return res.status(400).send({
            message: "This point does not belong to the selected route"
          });
        }

        const point = await Point.findOne({
          _id: pointId,
          published: true
        });

        if (!point) {
          return res.status(404).send({
            message: "Point not found or not published"
          });
        }

        // Evita contabilizar o mesmo ponto duas vezes
        const alreadyVisited = session.visitedPoints.some(
          id => id.toString() === pointId
        );

        if (alreadyVisited) {
          // o ponto já tinha sido visitado (por exemplo noutro percurso):
          // o progresso deste percurso pode ficar concluído na mesma
          const done = route.points.every(
            id => session.visitedPoints.some(v => v.toString() === id.toString())
          );

          if (done && !session.routeCompleted) {
            session.routeCompleted = true;
            session.routeCompletedAt = new Date();
            await session.save();
          }

          const badgeAwarded = await awardBadgeIfDone(session);

          return res.status(200).send({
            message: "Point already visited",
            visitedPoints: session.visitedPoints,
            visitedCount: route.points.filter(id =>
              session.visitedPoints.some(v => v.toString() === id.toString())
            ).length,
            totalPoints: route.points.length,
            allPointsVisited: done,
            badgeAwarded
          });
        }

        session.visitedPoints.addToSet(pointId);

        await session.save();

        const allPointsVisited = route.points.every(
          id => session.visitedPoints.some(
            visited => visited.toString() === id.toString()
          )
        );

        // ao visitar o último ponto o percurso fica concluído
        if (allPointsVisited && !session.routeCompleted) {
          session.routeCompleted = true;
          session.routeCompletedAt = new Date();
          await session.save();
        }

        const badgeAwarded = await awardBadgeIfDone(session);

        res.status(200).send({
          message: "Point marked as visited",
          visitedPoints: session.visitedPoints,
          visitedCount: route.points.filter((id) =>
            session.visitedPoints.some((v) => v.toString() === id.toString())
          ).length,
          totalPoints: route.points.length,
          allPointsVisited,
          badgeAwarded
        });

      } catch (err) {
        res.status(500).send({
          message: "Could not register point visit"
        });
      }
    }
  );

  // Terminar percurso
  router.post(
    "/:sessionId/complete-route",
    VerifyVisitorSession,
    async function (req, res) {
      try {
        const session = req.visitorSession;

        if (!session.route) {
          return res.status(400).send({
            message: "No route selected"
          });
        }

        const route = await Route.findById(session.route);

        if (!route) {
          return res.status(404).send({
            message: "Route not found"
          });
        }

        const allPointsVisited = route.points.every(
          id => session.visitedPoints.some(
            visited => visited.toString() === id.toString()
          )
        );

        if (!allPointsVisited) {
          return res.status(400).send({
            message: "Not all route points have been visited"
          });
        }

        if (!session.routeCompleted) {
          session.routeCompleted = true;
          session.routeCompletedAt = new Date();

          await session.save();
        }

        res.status(200).send({
          message: "Route completed successfully",
          routeCompleted: true
        });

      } catch (err) {
        res.status(500).send({
          message: "Could not complete route"
        });
      }
    }
  );

  // Obter desafios dos pontos visitados
  router.get(
    "/:sessionId/challenges",
    VerifyVisitorSession,
    async function (req, res) {
      try {
        const session = req.visitorSession;

        const challenges = await Challenge.find({
          point: { $in: session.visitedPoints },
          published: true
        }).populate("point", "title");

        // agrupar por percurso: percursos publicados (ou o escolhido) com pontos já visitados
        const found = await Route.find({
          points: { $in: session.visitedPoints },
          $or: [{ published: true }, { _id: session.route }]
        });
        const routes = await Promise.all(found.map(async (route) => ({
          _id: route._id,
          name: route.name,
          points: route.points,
          totalChallenges: await Challenge.countDocuments({ point: { $in: route.points }, published: true }),
          badge: session.badges.some((b) => b.route.toString() === route._id.toString())
        })));

        // Nunca enviar correctAnswer ao frontend
        const result = challenges.map(challenge => ({
          _id: challenge._id,
          question: challenge.question,
          options: challenge.options,
          score: challenge.score,
          point: challenge.point
        }));

        res.status(200).send({
          challenges: result,
          routes,
          total: result.length,
          totalScore: session.totalScore,
          answered: session.answeredChallenges.map((a) => ({
            challenge: a.challenge,
            answer: a.answer,
            correct: a.correct
          })),
          badges: session.badges
        });

      } catch (err) {
        res.status(500).send({
          message: "Could not load challenges"
        });
      }
    }
  );

  // Responder a um desafio
  router.post(
    "/:sessionId/challenges/:challengeId/answer",
    VerifyVisitorSession,
    async function (req, res) {
      try {
        const session = req.visitorSession;

        const { answer } = req.body;
        const challengeId = req.params.challengeId;

        if (!mongoose.Types.ObjectId.isValid(challengeId)) {
          return res.status(400).send({
            message: "Invalid challenge ID"
          });
        }

        if (!Number.isInteger(answer)) {
          return res.status(400).send({
            message: "Answer must be an option index"
          });
        }

        const challenge = await Challenge.findOne({
          _id: challengeId,
          published: true,
          point: { $in: session.visitedPoints }
        });

        if (!challenge) {
          return res.status(404).send({
            message: "Challenge not found"
          });
        }

        if (answer < 0 || answer >= challenge.options.length) {
          return res.status(400).send({
            message: "Invalid answer option"
          });
        }

        const alreadyAnswered = session.answeredChallenges.some(
          item => item.challenge.toString() === challengeId
        );

        if (alreadyAnswered) {
          return res.status(409).send({
            message: "Challenge already answered"
          });
        }

        const correct = answer === challenge.correctAnswer;
        const earnedScore = correct ? challenge.score : 0;

        // Regista a primeira resposta
        const updatedSession = await VisitorSession.findOneAndUpdate(
          {
            _id: session._id,
            "answeredChallenges.challenge": {
              $ne: challenge._id
            }
          },
          {
            $push: {
              answeredChallenges: {
                challenge: challenge._id,
                answer,
                correct,
                score: earnedScore
              }
            },
            $inc: {
              totalScore: earnedScore
            }
          },
          {
            new: true
          }
        );

        if (!updatedSession) {
          return res.status(409).send({
            message: "Challenge already answered"
          });
        }

        const badgeAwarded = await awardBadgeIfDone(updatedSession);

        res.status(200).send({
          message: correct
            ? "Correct answer"
            : "Incorrect answer",
          correct,
          earnedScore,
          correctAnswer: challenge.correctAnswer,
          totalScore: updatedSession.totalScore,
          badgeAwarded
        });

      } catch (err) {
        res.status(500).send({
          message: "Could not submit answer"
        });
      }
    }
  );

  return router;
}

module.exports = VisitsRouter;