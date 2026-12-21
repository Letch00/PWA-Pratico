let mongoose = require("mongoose");
let Schema = mongoose.Schema;

let RatingSchema = new Schema({
    username: { type: String, required: true },    // username de quem avalia
    score: { type: Number, required: true, min: 1, max: 5 }, // 1 a 5 estrelas
    message: { type: String, required: true },     // comentário
    createdAt: { type: Date, default: Date.now },  // data da avaliação
});

let Rating = mongoose.model("Rating", RatingSchema);

module.exports = Rating;