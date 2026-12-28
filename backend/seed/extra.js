const mongoose = require("mongoose");
const config = require("../config");
const Users = require("../data/users");
const User = require("../data/users/users");
const Rating = require("../data/ratings/ratings");
const Product = require("../data/product/product");
const Order = require("../data/order/order");
const Museum = require("../data/museum/museum");
const Session = require("../data/visitorSession/visitorSession");

// imagens de exemplo (Lorem Picsum)
const img = (id) => `https://picsum.photos/id/${id}/800/600`;

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

const users = [
  { username: "gestor", email: "gestor@gmail.com", phoneNumber: "910000001", password: "1234", role: { name: "Gestor", scope: "gestor" }, status: "active" },
  { username: "utilizador", email: "utilizador@gmail.com", phoneNumber: "910000002", password: "1234", role: { name: "Utilizador", scope: "utilizador" }, status: "active" },
  { username: "pendente", email: "pendente@gmail.com", phoneNumber: "910000003", password: "1234", role: { name: "Utilizador", scope: "utilizador" }, status: "pending" },
];

// avaliações de exemplo: nota global, clareza dos conteúdos e comentário (opcional)
const ratings = [
  { score: 5, clarityRating: 5, message: "Visita muito interessante!", createdAt: daysAgo(1) },
  { score: 4, clarityRating: 4, message: "Boa organização das salas.", createdAt: daysAgo(2) },
  { score: 5, clarityRating: 4, message: "Conteúdos claros e úteis.", createdAt: daysAgo(3) },
  { score: 3, clarityRating: 3, message: "Gostei, mas faltam mais legendas.", createdAt: daysAgo(4) },
  { score: 5, clarityRating: 5, message: "A sala das tradições é a melhor.", createdAt: daysAgo(6) },
  { score: 4, clarityRating: 5, message: "", createdAt: daysAgo(8) },
];

const products = [
  { name: "Livro de memórias", description: "Livro sobre a história da cidade.", category: "Livros", price: 24.9, stock: 20, image: img(24), published: true },
  { name: "Coleção de postais", description: "Postais com imagens antigas.", category: "Postais", price: 6.5, stock: 50, image: img(1015), published: true },
  { name: "Caneca do museu", description: "Caneca com o logótipo do museu.", category: "Recordações", price: 9.9, stock: 30, image: img(30), published: true },
  { name: "Tote bag (em preparação)", description: "Saco de pano, ainda por publicar.", category: "Recordações", price: 12, stock: 0, image: img(1062), published: false },
];

async function run() {
  await mongoose.connect(config.db);
  console.log("Ligado à BD:", mongoose.connection.name);

  // utilizadores de teste (não repete se já existirem)
  for (const user of users) {
    const exists = await User.findOne({ username: user.username });
    if (!exists) await Users.create(user);
  }

  // apaga os dados de exemplo anteriores
  await Rating.deleteMany({});
  await Product.deleteMany({});
  await Museum.deleteMany({});
  await Order.deleteMany({});

  // cada avaliação precisa de uma sessão de visita que já concluiu um percurso
  // (uma sessão com pelo menos uma medalha em "badges")
  for (let i = 0; i < ratings.length; i++) {
    const visit = await Session.create({ token: `seed-rating-${i}`, badges: [{}] });
    await Rating.create({ ...ratings[i], session: visit._id });
  }

  const savedProducts = await Product.insertMany(products);

  await Museum.create({
    name: "Casa da Memória",
    description: "Museu dedicado à história da cidade, às suas pessoas e tradições.",
    hourAvailable: "Terça a domingo, 10h - 18h",
    image: img(1040),
    contacts: { email: "geral@casadamemoria.pt", phone: 253000000 },
  });

  // encomendas de exemplo (cada uma precisa de uma sessão de visita)
  const buyers = [
    { name: "Maria Costa", email: "maria@exemplo.com", product: savedProducts[0], quantity: 1, status: "confirmed" },
    { name: "João Silva", email: "joao@exemplo.com", product: savedProducts[1], quantity: 3, status: "ready" },
    { name: "Inês Rocha", email: "ines@exemplo.com", product: savedProducts[2], quantity: 2, status: "delivered" },
  ];

  for (const buyer of buyers) {
    const session = await Session.create({ token: `seed-${buyer.name}` });
    await Order.create({
      session: session._id,
      customerName: buyer.name,
      customerEmail: buyer.email,
      items: [
        {
          product: buyer.product._id,
          name: buyer.product.name,
          unitPrice: buyer.product.price,
          quantity: buyer.quantity,
        },
      ],
      total: buyer.product.price * buyer.quantity,
      paid: true,
      status: buyer.status,
    });
  }

  console.log("Totais -> avaliações:", await Rating.countDocuments(),
    "| produtos:", await Product.countDocuments(),
    "| encomendas:", await Order.countDocuments(),
    "| museu:", await Museum.countDocuments(),
    "| utilizadores:", await User.countDocuments());
}

run()
  .catch((err) => console.error("ERRO:", err))
  .finally(() => mongoose.disconnect());