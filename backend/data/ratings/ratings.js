let mongoose = require("mongoose");
let Schema = mongoose.Schema;

let RatingSchema = new Schema({
    session: { type: Schema.Types.ObjectId, ref: "VisitorSession", required: true, unique: true },
    score: { type: Number, required: true, min: 1, max: 5 },
    clarityRating: { type: Number, required: true, min: 1, max: 5 },
    message: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
});

let Rating = mongoose.model("Rating", RatingSchema);

module.exports = Rating;