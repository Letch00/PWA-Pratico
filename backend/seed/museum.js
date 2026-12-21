const mongoose = require("mongoose");
const config = require("../config");
const Room = require("../data/room/room");
const Point = require("../data/pointOfInterest/pointOfInterest");
const Route = require("../data/route/route");
const Museum = require("../data/museum/museum");
const Product = require("../data/product/product");

// imagens de exemplo (Lorem Picsum) - trocar pelas imagens finais e citar a fonte no relatório
const img = (id) => `https://picsum.photos/id/${id}/800/600`;

const museum = [
  {
    room: {
      name: "Raízes e Tradições",
      description: "Sala dedicada aos ofícios antigos, às festas e às tradições que moldaram a comunidade.",
      available: true,
    },
    points: [
      {
        title: "A oficina do sapateiro",
        description: "Ferramentas, formas e moldes de uma oficina tradicional, onde cada par de sapatos era feito à mão.",
        category: "Ofícios",
        image: img(1015),
        published: true,
      },
      {
        title: "O tear tradicional",
        description: "Um tear de madeira com mais de cem anos que mostra como se tecia o linho e a lã em casa.",
        category: "Ofícios",
        image: img(1016),
        published: true,
      },
      {
        title: "As festas populares",
        description: "Trajes, estandartes e fotografias das festas que, ano após ano, juntam a comunidade na rua.",
        category: "Tradições",
        image: img(1018),
        published: true,
      },
    ],
  },
  {
    room: {
      name: "Fragmentos do Passado",
      description: "Objetos, documentos e memórias do quotidiano que ajudam a reconstruir a história da cidade.",
      available: true,
    },
    points: [
      {
        title: "Cartas e fotografias antigas",
        description: "Correspondência e retratos de família que guardam a voz de quem viveu na cidade há um século.",
        category: "Documentos",
        image: img(1020),
        published: true,
      },
      {
        title: "A cozinha de outros tempos",
        description: "Panelas de ferro, fogão a lenha e utensílios que contam como se cozinhava e se vivia em casa.",
        category: "Quotidiano",
        image: img(1025),
        published: true,
      },
      {
        title: "O rádio da família",
        description: "Um rádio dos anos 40, ponto de encontro das noites em casa e janela para o mundo.",
        category: "Quotidiano",
        image: img(1035),
        published: true,
      },
    ],
  },
  {
    room: {
      name: "Arte e Identidade",
      description: "Obras e expressões artísticas que contam quem somos e como nos vemos ao longo do tempo.",
      available: true,
    },
    points: [
      {
        title: "Retratos da comunidade",
        description: "Uma série de retratos de moradores que mostra os rostos e as histórias de diferentes gerações.",
        category: "Arte",
        image: img(1005),
        published: true,
      },
      {
        title: "Azulejos e padrões",
        description: "Painéis de azulejo e padrões decorativos que marcam a identidade visual da cidade.",
        category: "Arte",
        image: img(1043),
        published: true,
      },
      {
        title: "Vozes da cidade",
        description: "Gravações de testemunhos de moradores sobre o que significa pertencer a este lugar.",
        category: "Identidade",
        image: img(1062),
        published: true,
      },
      {
        // rascunho: serve para demonstrar que o visitante não vê conteúdos não publicados
        title: "Mural em restauro",
        description: "Mural em fase de restauro, ainda por publicar.",
        category: "Arte",
        image: img(1074),
        published: false,
      },
    ],
  },
];

const routes = [
  {
    name: "Raízes e Tradições",
    description: "Um percurso pelas origens da comunidade, dos ofícios antigos às tradições que ainda hoje se mantêm vivas.",
    estimatedMinutes: 45,
    room: "Raízes e Tradições",
  },
  {
    name: "Fragmentos do Passado",
    description: "Objetos, documentos e memórias do quotidiano que ajudam a reconstruir a história da cidade.",
    estimatedMinutes: 60,
    room: "Fragmentos do Passado",
  },
  {
    name: "Arte e Identidade",
    description: "Obras e expressões artísticas que contam quem somos e como nos vemos ao longo do tempo.",
    estimatedMinutes: 50,
    room: "Arte e Identidade",
  },

  
];



async function run() {
  await mongoose.connect(config.db);
  console.log("Ligado à BD:", mongoose.connection.name);

  // limpa pela ordem inversa das dependências
  await Route.deleteMany({});
  await Point.deleteMany({});
  await Room.deleteMany({});

  const publishedPointsByRoom = {};

  for (const item of museum) {
    const room = await Room.create(item.room);
    const points = await Point.insertMany(
      item.points.map((p) => ({ ...p, room: room._id }))
    );
    publishedPointsByRoom[room.name] = points.filter((p) => p.published);
    console.log(`Sala "${room.name}": ${points.length} pontos`);
  }

  for (const r of routes) {
    const route = await Route.create({
      name: r.name,
      description: r.description,
      estimatedMinutes: r.estimatedMinutes,
      points: publishedPointsByRoom[r.room].map((p) => p._id),
      published: true,
      custom: false,
    });
    console.log(`Percurso "${route.name}": ${route.points.length} pontos`);
  }

  console.log("Totais -> salas:", await Room.countDocuments(),
    "| pontos:", await Point.countDocuments(),
    "| percursos:", await Route.countDocuments());
}

run()
  .catch((err) => console.error("ERRO:", err))
  .finally(() => mongoose.disconnect());