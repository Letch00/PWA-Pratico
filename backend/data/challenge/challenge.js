let mongoose = require("mongoose");
let Schema = mongoose.Schema;

let ChallengeSchema = new Schema({
    point: { type: Schema.Types.ObjectId, ref: "PointOfInterest", required: true },
    question: { type: String, required: true },
    options: {
        type: [String],
        validate: {
            validator: (v) => v.length >= 2 && v.length <= 4,
            message: "A challenge must have between 2 and 4 options",
        },
    },
    correctAnswer: { type: Number, required: true, min: 0, max: 3 },
    score: { type: Number, required: true, min: 1 },
    published: { type: Boolean, default: false },
});

let Challenge = mongoose.model("Challenge", ChallengeSchema);

module.exports = Challenge;