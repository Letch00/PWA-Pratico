const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const path = require('path');
const socketIo = require("socket.io");
const config = require('./config');
const setupSocket = require('./socket');
const hostname = "127.0.0.1";
const port = 3000;
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");
let router = require('./router');
var app = express();

app.use(cors());

mongoose
  .connect(config.db)
  .then(() => console.log('Conection successful!'))
  .catch((err) => console.error(err));

const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://*:*",
  },
});
app.set("io", io);
io.on("connection", (socket) => {
  console.log("Socket, new connection", socket.id);

  socket.on("disconnect", () => {
    console.log("A user disconnected");
    socket.disconnect();
  });
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(router.init(io));
app.use('/images', express.static(path.join(__dirname, 'images')))

server.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}`);
});