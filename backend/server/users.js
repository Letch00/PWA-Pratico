//testeteeeeeee
const express = require("express");
const cookieParser = require("cookie-parser");

const Users = require("../data/users");
const scopes = require("../data/users/scopes");
const VerifyToken = require("../middleware/token");

const UsersRouter = () => {
  const router = express();

  // Todas as rotas deste servidor precisam de autenticação
  router.use(cookieParser());
  //router.use(VerifyToken);

  // Verificar se o utilizador tem um dos perfis permitidos
  const admin = Users.autorize([scopes.Admin]);
  const adminManager = Users.autorize([
    scopes.Admin,
    scopes.Manager,
  ]);

  // Criar utilizador (apenas Admin)
  router
    .route("/")
    .post(admin, async (req, res) => {
      try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password || !role) {
          return res.status(400).send({
            message: "Missing required fields",
          });
        }

        const validRoles = [
          scopes.Admin,
          scopes.Manager,
          scopes.User,
        ];

        if (!role.scope || !role.scope.every((s) => validRoles.includes(s))) {
          return res.status(400).send({
            message: "Invalid role",
          });
        }

        const result = await Users.create({
          ...req.body,
          status: "active",
        });

        res.status(201).send(result);
      } catch (err) {
        console.error(err);
        res.status(400).send({
          message: "Could not create user",
        });
      }
    })

    // Listar utilizadores (apenas Admin)
    .get(admin, async (req, res) => {
      try {
        const limit = parseInt(req.query.limit) || 5;
        const skip = parseInt(req.query.skip) || 0;

        const result = await Users.findAll({
          limit,
          skip: limit * skip,
        });

        res.status(200).send({
          auth: true,
          users: result,
        });
      } catch (err) {
        console.error(err);
        res.status(500).send({
          message: "Could not load users",
        });
      }
    });

  // Consultar o próprio perfil
  router.get("/perfil", async (req, res) => {
    try {
      const user = await Users.findUserById(req.id);

      if (!user) {
        return res.status(404).send({
          message: "User not found",
        });
      }

      res.status(200).send({
        auth: true,
        data: user,
      });
    } catch (err) {
      console.error(err);
      res.status(500).send({
        message: "Could not load profile",
      });
    }
  });

  // Consultar um utilizador pelo ID (Admin)
  router.get("/:userId", admin, async (req, res) => {
    try {
      const user = await Users.findUserById(req.params.userId);

      if (!user) {
        return res.status(404).send({
          message: "User not found",
        });
      }

      res.status(200).send(user);
    } catch (err) {
      res.status(500).send({
        message: "Could not load user",
      });
    }
  });

  // Atualizar dados de um utilizador (Admin)
  router.put("/:userId", admin, async (req, res) => {
    try {
      const user = await Users.update(
        req.params.userId,
        req.body
      );

      if (!user) {
        return res.status(404).send({
          message: "User not found",
        });
      }

      res.status(200).send(user);
    } catch (err) {
      console.error(err);
      res.status(400).send({
        message: "Could not update user",
      });
    }
  });

  // Alterar perfil de um utilizador (Admin)
  router.put("/:userId/role", admin, async (req, res) => {
    try {
      const { role } = req.body;

      const validRoles = [
        scopes.Admin,
        scopes.Manager,
        scopes.User,
      ];

      if (!role || !role.scope || !role.scope.every((s) => validRoles.includes(s))) {
        return res.status(400).send({
          message: "Invalid role",
        });
      }

      const user = await Users.update(
        req.params.userId,
        { role }
      );

      if (!user) {
        return res.status(404).send({
          message: "User not found",
        });
      }

      res.status(200).send(user);
    } catch (err) {
      console.error(err);
      res.status(400).send({
        message: "Could not change user role",
      });
    }
  });

  // Aprovar conta pendente (Admin)
  router.put("/:userId/approve", admin, async (req, res) => {
    try {
      const user = await Users.update(
        req.params.userId,
        { status: "active" }
      );

      if (!user) {
        return res.status(404).send({
          message: "User not found",
        });
      }

      res.status(200).send(user);
    } catch (err) {
      res.status(400).send({
        message: "Could not approve user",
      });
    }
  });

  return router;
};

module.exports = UsersRouter;
