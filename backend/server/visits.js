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

            if (session.route) {
                if (session.route.toString() !== routeId) {
                    return res.status(409).send({
                        message: "A route has already been selected for this visit"
                    });
                }

                return res.status(200).send({
                    message: "Route already selected",
                    route: session.route
                });
            }

            session.route = route._id;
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

                if (session.routeCompleted) {
                    return res.status(400).send({
                        message: "Route already completed"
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
                    return res.status(200).send({
                        message: "Point already visited",
                        visitedPoints: session.visitedPoints
                    });
                }

                session.visitedPoints.addToSet(pointId);

                await session.save();

                const allPointsVisited = route.points.every(
                    id => session.visitedPoints.some(
                        visited => visited.toString() === id.toString()
                    )
                );

                res.status(200).send({
                    message: "Point marked as visited",
                    visitedPoints: session.visitedPoints,
                    visitedCount: session.visitedPoints.length,
                    totalPoints: route.points.length,
                    allPointsVisited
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

                if (!session.routeCompleted) {
                    return res.status(400).send({
                        message: "Complete the route first"
                    });
                }

                const challenges = await Challenge.find({
                    point: { $in: session.visitedPoints },
                    published: true
                }).populate("point", "title");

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
                    total: result.length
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

                if (!session.routeCompleted) {
                    return res.status(400).send({
                        message: "Complete the route first"
                    });
                }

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

                // Verificar se todos os desafios estão respondidos
                const allChallenges = await Challenge.find({
                    point: { $in: updatedSession.visitedPoints },
                    published: true
                }).select("_id");

                const allAnswered = allChallenges.every(
                    item => updatedSession.answeredChallenges.some(
                        answered => answered.challenge.toString() === item._id.toString()
                    )
                );

                let badgeAwarded = false;

                if (
                    allAnswered &&
                    !updatedSession.badges.some(
                        badge => badge.route.toString() === updatedSession.route.toString()
                    )
                ) {
                    updatedSession.badges.push({
                        route: updatedSession.route
                    });

                    await updatedSession.save();

                    badgeAwarded = true;
                }

                res.status(200).send({
                    message: correct
                        ? "Correct answer"
                        : "Incorrect answer",
                    correct,
                    earnedScore,
                    totalScore: updatedSession.totalScore,
                    allChallengesCompleted: allAnswered,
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