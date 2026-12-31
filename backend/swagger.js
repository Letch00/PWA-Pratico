const str = { type: "string" };
const num = { type: "number" };
const int = { type: "integer" };
const bool = { type: "boolean" };
const list = (items) => ({ type: "array", items });
const obj = (properties, required) => ({ type: "object", properties, ...(required && { required }) });
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });

const schemas = {
  Login: obj({ username: str, password: str, isQrCode: bool }, ["username", "password"]),
  Register: obj({ username: str, email: str, phoneNumber: str, password: str }, ["username", "email", "phoneNumber", "password"]),
  User: obj({
    username: str, email: str, phoneNumber: str, password: str,
    role: obj({ name: str, scope: { type: "string", enum: ["admin", "gestor", "utilizador"] } }),
    status: { type: "string", enum: ["pending", "active"] },
  }),
  Room: obj({ name: str, description: str, available: bool }, ["name", "description"]),
  Point: obj({
    title: str, description: str, category: str, image: str,
    room: { type: "string", description: "ID da sala" },
    published: bool,
    documents: list(obj({ name: str, url: str })),
    videos: list(str),
    gallery: list(str),
    layout: { type: "string", enum: ["image-featured", "image-text"] },
    visible: obj({ description: bool, gallery: bool, video: bool, documents: bool }),
  }, ["title", "description", "category", "room"]),
  Challenge: obj({
    question: str,
    options: { ...list(str), minItems: 2, maxItems: 4 },
    correctAnswer: { type: "integer", minimum: 0, maximum: 3, description: "Posição da opção certa (começa em 0)" },
    score: { type: "integer", minimum: 1 },
    published: bool,
  }, ["question", "options", "correctAnswer", "score"]),
  Route: obj({ name: str, description: str, estimatedMinutes: int, points: list(str), published: bool }, ["name", "description"]),
  Museum: obj({
    name: str, description: str, hourAvailable: str, image: str,
    contacts: obj({ email: str, phone: num }, ["email", "phone"]),
  }, ["name", "description", "hourAvailable", "image", "contacts"]),
  Product: obj({ name: str, description: str, category: str, image: str, price: num, stock: int, published: bool }, ["name", "description", "category", "price", "stock"]),
  Order: obj({
    session: { type: "string", description: "ID da sessão de visita" },
    customerName: str, customerEmail: str,
    items: list(obj({ product: str, quantity: { type: "integer", minimum: 1 } }, ["product", "quantity"])),
  }, ["session", "customerName", "customerEmail", "items"]),
  OrderStatus: obj({ status: { type: "string", enum: ["confirmed", "ready", "delivered"] } }, ["status"]),
  Survey: obj({
    session: str,
    overallRating: { type: "integer", minimum: 1, maximum: 5 },
    clarityRating: { type: "integer", minimum: 1, maximum: 5 },
    comment: str,
  }, ["session", "overallRating", "clarityRating"]),
  Rating: obj({ username: str, score: { type: "integer", minimum: 1, maximum: 5 }, message: str }, ["username", "score", "message"]),
  SelectRoute: obj({ routeId: str }, ["routeId"]),
  Message: obj({ text: { type: "string", maxLength: 1000 } }, ["text"]),
  Answer: obj({ answer: { type: "integer", minimum: 0 } }, ["answer"]),
};

const paths = {};
const pageParams = ["page", "limit"];

// auth: "cookie" (login no backoffice), "visitor" (token da sessão) ou nada (público)
function add(method, path, tag, summary, { auth, roles, body, query = [], status = 200 } = {}) {
  const parameters = [
    ...[...path.matchAll(/{(\w+)}/g)].map((m) => ({ name: m[1], in: "path", required: true, schema: str })),
    ...query.map((name) => ({ name, in: "query", schema: ["page", "limit", "skip"].includes(name) ? int : str })),
  ];

  const responses = { [status]: { description: "Sucesso" }, 500: { description: "Erro no servidor" } };
  if (auth) responses[401] = { description: "Sem autenticação ou token inválido" };
  if (roles) responses[403] = { description: "Sem permissão" };

  paths[path] = paths[path] || {};
  paths[path][method] = {
    tags: [tag],
    summary: roles ? `${summary} (${roles})` : summary,
    ...(parameters.length && { parameters }),
    ...(body && { requestBody: { required: true, content: { "application/json": { schema: ref(body) } } } }),
    ...(auth && { security: [{ [auth === "visitor" ? "visitorToken" : "cookieAuth"]: [] }] }),
    responses,
  };
}

const A = { auth: "cookie", roles: "admin" };
const AG = { auth: "cookie", roles: "admin, gestor" };
const AGU = { auth: "cookie", roles: "admin, gestor, utilizador" };
const V = { auth: "visitor" };

add("post", "/auth/login", "Autenticação", "Login (guarda o cookie token)", { body: "Login" });
add("post", "/auth/register", "Autenticação", "Registar conta (fica pendente)", { body: "Register", status: 201 });
add("get", "/auth/logout", "Autenticação", "Logout", { auth: "cookie" });
add("get", "/auth/me", "Autenticação", "Dados do utilizador autenticado", { auth: "cookie" });

add("get", "/users/perfil", "Utilizadores", "Ver perfil", AGU);
add("get", "/users", "Utilizadores", "Listar utilizadores", { ...A, query: ["limit", "skip"] });
add("post", "/users", "Utilizadores", "Criar utilizador", { ...A, body: "User", status: 201 });
add("put", "/users/{userId}", "Utilizadores", "Editar utilizador", { ...A, body: "User" });
add("put", "/users/{userId}/approve", "Utilizadores", "Aprovar conta pendente", A);

add("get", "/rooms", "Salas", "Listar salas", { query: pageParams });
add("post", "/rooms", "Salas", "Criar sala", { ...AGU, body: "Room", status: 201 });
add("get", "/rooms/{roomId}", "Salas", "Ver sala");
add("put", "/rooms/{roomId}", "Salas", "Editar sala", { ...AG, body: "Room" });
add("delete", "/rooms/{roomId}", "Salas", "Apagar sala", { ...A, status: 204 });

add("get", "/points", "Pontos de interesse", "Listar pontos publicados", { query: [...pageParams, "room", "category"] });
add("post", "/points", "Pontos de interesse", "Criar ponto", { ...AGU, body: "Point", status: 201 });
add("get", "/points/backoffice", "Pontos de interesse", "Listar no backoffice", { ...AGU, query: pageParams });
add("get", "/points/backoffice/{pointId}", "Pontos de interesse", "Ver no backoffice", AGU);
add("get", "/points/{pointId}", "Pontos de interesse", "Ver ponto publicado");
add("put", "/points/{pointId}", "Pontos de interesse", "Editar ponto", { ...AGU, body: "Point" });
add("delete", "/points/{pointId}", "Pontos de interesse", "Apagar ponto", { ...A, status: 204 });
add("post", "/points/{pointId}/challenges", "Desafios", "Criar desafio para um ponto", { ...AGU, body: "Challenge", status: 201 });

add("post", "/visits", "Visitas", "Iniciar visita (devolve _id e token)", { status: 201 });
add("get", "/visits/stats", "Visitas", "Estatísticas do dashboard", AG);
add("get", "/visits/{sessionId}", "Visitas", "Progresso da visita", V);
add("post", "/visits/{sessionId}/route", "Visitas", "Escolher percurso", { ...V, body: "SelectRoute" });
add("post", "/visits/{sessionId}/points/{pointId}", "Visitas", "Marcar ponto como visitado", V);
add("post", "/visits/{sessionId}/complete-route", "Visitas", "Terminar percurso", V);
add("get", "/visits/{sessionId}/challenges", "Desafios", "Perguntas dos pontos visitados", V);
add("post", "/visits/{sessionId}/challenges/{challengeId}/answer", "Desafios", "Responder a uma pergunta", { ...V, body: "Answer" });

add("get", "/routes", "Percursos", "Listar percursos publicados", { query: pageParams });
add("post", "/routes", "Percursos", "Criar percurso", { ...AGU, body: "Route", status: 201 });
add("get", "/routes/backoffice", "Percursos", "Listar no backoffice", { ...AGU, query: pageParams });
add("get", "/routes/backoffice/{routeId}", "Percursos", "Ver no backoffice", AGU);
add("get", "/routes/{routeId}", "Percursos", "Ver percurso publicado");
add("put", "/routes/{routeId}", "Percursos", "Editar percurso", { ...AGU, body: "Route" });
add("delete", "/routes/{routeId}", "Percursos", "Apagar percurso", { ...A, status: 204 });

add("get", "/museum", "Museu", "Dados do museu");
add("post", "/museum", "Museu", "Configurar museu", { ...A, body: "Museum", status: 201 });

add("get", "/products", "Loja", "Listar produtos publicados", { query: pageParams });
add("post", "/products", "Loja", "Criar produto", { ...AG, body: "Product", status: 201 });
add("get", "/products/backoffice", "Loja", "Listar no backoffice", { ...AG, query: pageParams });
add("get", "/products/backoffice/{productId}", "Loja", "Ver no backoffice", AG);
add("get", "/products/{productId}", "Loja", "Ver produto publicado");
add("put", "/products/{productId}", "Loja", "Editar produto", { ...AG, body: "Product" });
add("delete", "/products/{productId}", "Loja", "Apagar produto", A);

add("post", "/orders", "Encomendas", "Criar encomenda", { body: "Order", status: 201 });
add("get", "/orders", "Encomendas", "Listar encomendas", { ...AG, query: [...pageParams, "status"] });
add("get", "/orders/session/{sessionId}", "Encomendas", "Encomendas de uma sessão");
add("put", "/orders/{orderId}", "Encomendas", "Mudar estado", { ...AG, body: "OrderStatus" });

add("post", "/surveys", "Inquéritos", "Enviar inquérito (um por sessão)", { body: "Survey", status: 201 });
add("get", "/surveys", "Inquéritos", "Listar respostas", { ...AG, query: pageParams });

add("get", "/ratings", "Avaliações", "Listar avaliações", { query: pageParams });
add("post", "/ratings", "Avaliações", "Criar avaliação", { body: "Rating", status: 201 });
add("get", "/ratings/average", "Avaliações", "Média das avaliações");
add("get", "/ratings/{ratingId}", "Avaliações", "Ver avaliação");

add("get", "/messages/session/{sessionId}", "Chat", "Conversa do visitante", V);
add("post", "/messages/session/{sessionId}", "Chat", "Visitante envia mensagem", { ...V, body: "Message", status: 201 });
add("get", "/messages", "Chat", "Listar conversas", { ...AGU, query: pageParams });
add("get", "/messages/{sessionId}", "Chat", "Ver uma conversa", AGU);
add("post", "/messages/{sessionId}", "Chat", "Responder ao visitante", { ...AGU, body: "Message", status: 201 });

module.exports = {
  openapi: "3.0.3",
  info: { title: "API do Museu - TPRATICO", version: "1.0.0" },
  servers: [{ url: "/" }],
  paths,
  components: {
    schemas,
    securitySchemes: {
      cookieAuth: { type: "apiKey", in: "cookie", name: "token" },
      visitorToken: { type: "apiKey", in: "header", name: "x-visitor-token" },
    },
  },
};