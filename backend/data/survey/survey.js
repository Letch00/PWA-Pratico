const mongoose = require('mongoose');

const ratingField = {
  type: Number,
  required: true,
  min: 1,
  max: 5,
  validate: { validator: Number.isInteger, message: 'A classificação tem de ser um número inteiro' },
};

const surveySchema = new mongoose.Schema({
  session: { type: mongoose.Schema.Types.ObjectId, ref: 'VisitorSession', required: true, unique: true },    // uma resposta por sessão de visita
  overallRating: ratingField,    // classificação global de 1 a 5
  clarityRating: ratingField,    // clareza dos conteúdos de 1 a 5
  comment: { type: String },    // opcional
  date: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Survey', surveySchema);