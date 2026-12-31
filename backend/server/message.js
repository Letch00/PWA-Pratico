const express = require("express");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");

const Messages = require("../data/message");
const Users = require("../data/users");
const VerifyToken = require("../middleware/token");
const VerifyVisitorSession = require("../middleware/visitorSession");
const pagination = require("../middleware/pagination");
const scopes = require("../data/users/scopes");

const MAX_LENGTH = 1000;

// devolve o texto limpo, ou null se for inválido
function readText(body) {
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  return text && text.length <= MAX_LENGTH ? text : null;
}

// o visitante não recebe dados das contas da equipa
function forVisitor(message) {
  const { _id, author, text, createdAt } = message;
  return { _id, author, text, createdAt };
}

function MessageRouter(io) {
  const router = express.Router();

  router.use(express.json());

  const auth = [cookieParser(), VerifyToken];
  const team = Users.autorize([scopes.Admin, scopes.Gestor, scopes.Utilizador]);

  function notify(rooms, message) {
    if (!io) return;

    io.to(rooms).emit("chat_message", {
      messageId: String(message._id),
      sessionId: String(message.session),
      author: message.author,
      text: message.text,
    });
  }

  function validSessionId(req, res, next) {
    if (!mongoose.Types.ObjectId.isValid(req.params.sessionId)) {
      return res.status(400).send({ message: "Identificador de conversa inválido." });
    }
    next();
  }

  // ---------- visitante: só a conversa da própria sessão ----------
  router
    .route("/session/:sessionId")
    .get(VerifyVisitorSession, async (req, res) => {
      try {
        const session = req.visitorSession._id;
        await Messages.markRead(session, "staff");
        const messages = await Messages.findBySession(session);

        res.status(200).send(messages.map(forVisitor));
      } catch (err) {
        res.status(500).send({ message: "Não foi possível carregar as mensagens." });
      }
    })
    .post(VerifyVisitorSession, async (req, res) => {
      const text = readText(req.body);

      if (!text) {
        return res.status(400).send({ message: `Escreve uma mensagem (até ${MAX_LENGTH} caracteres).` });
      }

      try {
        const message = await Messages.create({
          session: req.visitorSession._id,
          author: "visitor",
          text,
        });

        notify(["staff"], message);

        res.status(201).send(forVisitor(message));
      } catch (err) {
        res.status(500).send({ message: "Não foi possível enviar a mensagem." });
      }
    });

  // ---------- equipa: Administrador, Gestor e Utilizador ----------
  router.get("/", auth, team, pagination, async (req, res) => {
    try {
      res.status(200).send(await Messages.findConversations(req.pagination));
    } catch (err) {
      res.status(500).send({ message: "Não foi possível carregar as conversas." });
    }
  });

  router
    .route("/:sessionId")
    .get(auth, team, validSessionId, async (req, res) => {
      try {
        await Messages.markRead(req.params.sessionId, "visitor");
        res.status(200).send(await Messages.findBySession(req.params.sessionId));
      } catch (err) {
        res.status(500).send({ message: "Não foi possível carregar as mensagens." });
      }
    })
    .post(auth, team, validSessionId, async (req, res) => {
      const text = readText(req.body);

      if (!text) {
        return res.status(400).send({ message: `Escreve uma resposta (até ${MAX_LENGTH} caracteres).` });
      }

      try {
        if (!(await Messages.existsForSession(req.params.sessionId))) {
          return res.status(404).send({ message: "Conversa não encontrada." });
        }

        const message = await Messages.create({
          session: req.params.sessionId,
          author: "staff",
          user: req.id,
          text,
        });

        // o visitante dono da conversa e o resto da equipa
        notify([`session:${req.params.sessionId}`, "staff"], message);

        res.status(201).send(message);
      } catch (err) {
        res.status(500).send({ message: "Não foi possível enviar a resposta." });
      }
    });

  return router;
}

module.exports = MessageRouter;