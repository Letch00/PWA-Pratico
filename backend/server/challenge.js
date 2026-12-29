
const express = require("express");
const mongoose = require("mongoose");
const Challenge = require("../data/challenge");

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

    return router;
}

module.exports = ChallengeRouter;
