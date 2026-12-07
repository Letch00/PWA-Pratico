const config = require("../../config");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

function UserService(UserModel) {
  return { createToken, verifyToken, findUser, autorize ,create,update};

function create(user) {
    return createPassword(user).then((hashPassword, err) => {
      if (err) {
        return Promise.reject("Not saved the user");
      }

      let newUserWithPassword = {
        ...user,
        password: hashPassword,
      };

      let newUser = UserModel(newUserWithPassword);
      return save(newUser);
    });
  }

  function createToken(user) {
    let token = jwt.sign(
      { id: user._id, name: user.name, role: user.role.scope },
      config.secret,
      {
        expiresIn: config.expiresPassword,
      },
    );

    return { auth: true, token };
  }

  function verifyToken(token) {
    return new Promise((resolve, reject) => {
      jwt.verify(token, config.secret, (err, decoded) => {
        if (err) return reject();
        resolve(decoded);
      });
    });
  }

  function save(model) {
    return new Promise(function (resolve, reject) {
      // do a thing, possibly async, then…
      model.save(function (err) {
        console.log(err)
        if (err) reject("There is a problema with register");

        resolve({
          message: "User saved",
          user: model,
        });
      });
    });
  }

  function findUser({ name, password, isQrCode }) {
    return UserModel.findOne({ name }).then((user) => {
      if (!user) return Promise.reject("This data is wrong");

      if (isQrCode) {
        return user.password === password ? user : Promise.reject("User not valid");
      }
      return bcrypt.compare(password, user.password).then((match) =>
        match ? user : Promise.reject("User not valid")
      );
    });
  }
  function update(id, user) {
    console.log("user", user);
    return new Promise(function (resolve, reject) {
      console.log("user", user);
      UserModel.findByIdAndUpdate(id, user, function (err, userUpdated) {
        if (err) reject("Dont updated User");
        resolve(userUpdated);
      });
    });
  }


  // uso: router.get("/x", Autorize(["admin", "manager"]), ...)
  function autorize(scopes) {
    return (req, res, next) => {
      if (scopes.includes(req.roleUser)) {
        next();
      } else {
        res.status(403).json({ message: "Forbidden" });
      }
    };
  }
}

module.exports = UserService;