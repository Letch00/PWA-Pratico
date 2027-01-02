
const express = require("express");
const mongoose = require("mongoose");
const Challenge = require("../data/challenge");
const Model = require("../data/challenge/challenge");
const cookieParser = require("cookie-parser");
const Users = require("../data/users");
const scopes = require("../data/users/scopes");
const VerifyToken = require("../middleware/token");
const pagination = require("../middleware/pagination");

function ChallengeRouter() {
    const router = express.Router();

    // Listar desafios de um ponto de interesse
    router.get("/point/:pointId", function (req, res) {
        const { pointId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(pointId)) {
            return res.status(400).send({
                message: "Invalid point ID"
            });
        }

        Challenge.findByPoint(pointId)
            .then((challenges) => {
                const published = challenges.filter(
                    challenge => challenge.published
                );

                res.status(200).send(published);
            })
            .catch((err) => {
                console.error(err);
                res.status(500).send({
                    message: "Could not load challenges"
                });
            });
    });

    // ---- backoffice ----
    const team = [cookieParser(), VerifyToken, Users.autorize([scopes.Admin, scopes.Gestor, scopes.Utilizador])];
    const managers = [cookieParser(), VerifyToken, Users.autorize([scopes.Admin, scopes.Gestor])];
    router.use(express.json());

    function read(req) {
        const { point, question, options, correctAnswer, score, published } = req.body;
        const list = Array.isArray(options) ? options.map((o) => String(o).trim()).filter(Boolean) : [];
        if (!mongoose.Types.ObjectId.isValid(point) || !String(question || "").trim()) return null;
        if (list.length < 2 || list.length > 4) return null;
        if (!Number.isInteger(correctAnswer) || correctAnswer < 0 || correctAnswer >= list.length) return null;
        if (!(Number(score) > 0)) return null;
        // o Utilizador só grava rascunhos
        return { point, question: question.trim(), options: list, correctAnswer, score: Number(score),
            published: req.roleUser === scopes.Utilizador ? false : Boolean(published) };
    }
    const invalid = { message: "Dados inválidos: ponto, pergunta, 2 a 4 opções, resposta correta e pontuação." };
    const fail = (res) => () => res.status(500).send({ message: "Não foi possível concluir a operação." });

    router.get("/", team, pagination, (req, res) => {
        const filter = {};
        const search = String(req.query.search || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (search) filter.question = { $regex: search, $options: "i" };
        if (req.query.published) filter.published = req.query.published === "true";
        if (req.roleUser === scopes.Utilizador) filter.published = false;
        const { limit, skip } = req.pagination;

        Promise.all([
            Model.find(filter).populate("point", "title").sort({ question: 1 }).skip(skip).limit(limit),
            Model.countDocuments(filter)
        ]).then(([data, total]) => res.send({ data, total, hasMore: skip + limit < total })).catch(fail(res));
    });

    router.post("/", team, (req, res) => {
        const body = read(req);
        if (!body) return res.status(400).send(invalid);
        Model.create(body).then((c) => res.status(201).send(c)).catch(fail(res));
    });

    router.put("/:id", team, (req, res) => {
        const body = read(req);
        if (!body) return res.status(400).send(invalid);
        const filter = { _id: req.params.id };
        if (req.roleUser === scopes.Utilizador) filter.published = false;
        Model.findOneAndUpdate(filter, body, { new: true })
            .then((c) => c ? res.send(c) : res.status(404).send({ message: "Desafio não encontrado ou já publicado." }))
            .catch(fail(res));
    });

    router.delete("/:id", managers, (req, res) => {
        Model.findByIdAndDelete(req.params.id).then(() => res.status(204).send()).catch(fail(res));
    });

    return router;
}

module.exports = ChallengeRouter;
