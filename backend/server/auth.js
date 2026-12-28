const bodyParser = require("body-parser");
const express = require("express");
const mongoose = require("mongoose");
const Users = require("../data/users");
const cookieParser = require("cookie-parser");
const VerifyToken = require("../middleware/token");

function AuthRouter() {
  let router = express();

  router.use(bodyParser.json({ limit: "100mb" }));
  router.use(bodyParser.urlencoded({ limit: "100mb", extended: true }));

  router.route("/login").post(function (req, res) {
    return Users.findUser(req.body)
      .then((user) => Users.createToken(user))
      .then((response) => {
        res.cookie("token", response.token, { httpOnly: true });
        res.status(200).send(response);
      })
      .catch((err) => {
        console.log(err);
        res.cookie("token", "", { httpOnly: true, maxAge: 0 });
        res.status(401).send(err);
      });
  });

  router.route("/register").post(function (req, res) {
    const body = req.body;

    const newUser = {
      username: body.username,
      email: body.email,
      phoneNumber: body.phoneNumber,
      password: body.password,
      status: "pending",
      role: {
        name: "Utilizador",
        scope: "utilizador",
      },
    };

    Users.create(newUser)
      .then((user) => {
        res.status(201).send({
          auth: false,
          message: "Conta criada. Aguarda aprovação do Administrador.",
          user: { id: user._id, username: user.username, status: user.status },
        });
      })
      .catch((err) => {
        res.status(500).send(err);
      });
  });

  router.use(cookieParser());
  router.use(VerifyToken);

  router.route("/logout").get(function (req, res) {
    res.cookie("token", req.cookies.token, { httpOnly: true, maxAge: 0 });
    res.status(200).send({ logout: true });
  });

  router.route("/me").get(function (req, res) {
    const User = mongoose.model("User");

    User.findById(req.id)
      .then((user) => {
        if (!user) {
          return res.status(404).send({ message: "Utilizador não encontrado" });
        }
        res.status(200).send({
          auth: true,
          decoded: req.roleUser, // "admin" | "gestor" | "utilizador"
          user: {
            username: user.username,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
          },
        });
      })
      .catch((err) => {
        console.log(err);
        res.status(500).send({ message: "Erro ao obter dados do perfil" });
      });
  });

  return router;
}

module.exports = AuthRouter;