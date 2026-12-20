const mongoose = require("mongoose");
const config = require("../config");
const Users = require("../data/users");

mongoose
  .connect(config.db)
  .then(() =>
    Users.create({
      username: "admin",
      email: "admin@gmail.com",
      phoneNumber: "910000000",
      password: "1234",
      role: { name: "Administrador", scope: "admin" },
      status: "active",
    })
  )
  .then((user) => console.log("Admin criado:", user.username))
  .catch((err) => console.error(err))
  .finally(() => mongoose.disconnect());