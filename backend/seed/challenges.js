const mongoose = require("mongoose");
const config = require("../config");
const Point = require("../data/pointOfInterest/pointOfInterest");
const Challenge = require("../data/challenge/challenge");

// quatro perguntas de escolha múltipla, ligadas aos primeiros pontos publicados
const questions = [
  { question: "Como era feito cada par de sapatos na oficina?", options: ["À mão", "Numa fábrica", "Com impressora 3D"], correctAnswer: 0, score: 10 },
  { question: "Que fio se tecia no tear tradicional?", options: ["Plástico", "Linho e lã", "Metal"], correctAnswer: 1, score: 10 },
  { question: "O que se mostra nas festas populares?", options: ["Trajes e estandartes", "Carros", "Computadores"], correctAnswer: 0, score: 15 },
  { question: "Para que serve este museu?", options: ["Vender carros", "Contar a história da cidade", "Ensinar a cozinhar"], correctAnswer: 1, score: 5 },
];

async function run() {
  await mongoose.connect(config.db);

  const points = await Point.find({ published: true }).limit(questions.length);

  await Challenge.deleteMany({});

  for (let i = 0; i < points.length; i++) {
    await Challenge.create({ ...questions[i], point: points[i]._id, published: true });
  }

  console.log("Desafios criados:", await Challenge.countDocuments());
}

run()
  .catch((err) => console.error("ERRO:", err))
  .finally(() => mongoose.disconnect());