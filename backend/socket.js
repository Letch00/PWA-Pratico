const mongoose = require("mongoose");
const Users = require("./data/users");
const VisitorSession = require("./data/visitorSession/visitorSession");

// Cada ligação entra em "salas" para receber só o que lhe diz respeito:
//   "staff"        -> equipa do museu (cookie de login válido)
//   "session:<id>" -> visitante dono dessa sessão (id + token)
function setupSocket(io) {
  io.on("connection", (socket) => {
    const cookie = socket.handshake.headers.cookie || "";
    const token = cookie.match(/(?:^|;\s*)token=([^;]+)/)?.[1];

    if (token) {
      Users.verifyToken(token)
        .then(() => socket.join("staff"))
        .catch(() => {});
    }

    socket.on("identify", async (data) => {
      const { sessionId, token } = data || {};

      if (!mongoose.Types.ObjectId.isValid(sessionId) || typeof token !== "string") return;

      try {
        if (await VisitorSession.exists({ _id: sessionId, token })) {
          socket.join(`session:${sessionId}`);
        }
      } catch (err) {
        console.error(err);
      }
    });
  });
}

module.exports = setupSocket;