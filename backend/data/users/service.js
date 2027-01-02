const config = require("../../config");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

function UserService(UserModel) {
  return {
    create,
    createToken,
    verifyToken,
    findUser,
    findAll,
    update,
    findUserById,
    changePassword,
    autorize,
  };

  function create(user) {
    return bcrypt
      .hash(user.password, config.saltRounds || 10)
      .then((hashedPassword) => {
        const newUser = new UserModel({
          ...user,
          password: hashedPassword,
        });
        return newUser.save();
      });
  }

function createToken(user) {
  const roleScope = user.role && user.role.scope ? user.role.scope : user.role;

  const token = jwt.sign(
    { id: user._id, username: user.username, role: roleScope },
    config.secret,
    { expiresIn: config.expiresPassword }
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

  function findUser({ username, password, isQrCode }) {
  return UserModel.findOne({ username }).then((user) => {
    if (!user) return Promise.reject("This data is wrong");

    if (user.status !== "active") {
      return Promise.reject("Conta pendente de aprovação pelo Administrador");
    }

    // Login normal e login por QR: ambos validam a password com bcrypt
    return bcrypt
      .compare(password, user.password)
      .then((match) => (match ? user : Promise.reject("User not valid")));
  });
}


  function findAll({ pagination }) {
    const { limit, skip } = pagination;
    return Promise.all([
      UserModel.find({}, { password: 0 }).skip(skip).limit(limit),
      UserModel.countDocuments(),
    ]).then(([users, total]) => ({
      users,
      pagination: {
        pageSize: limit,
        page: Math.floor(skip / limit),
        hasMore: skip + limit < total,
        total,
      },
    }));
  }

  function update(id, values) {
    return UserModel.findByIdAndUpdate(id, values, { new: true });
  }

  function findUserById(id) {
    return UserModel.findById(id, { password: 0 });
  }

  function changePassword(id, currentPassword, newPassword) {
    return UserModel.findById(id).then((user) => {
      if (!user) return Promise.reject("Utilizador não encontrado");

      return bcrypt.compare(currentPassword, user.password).then((match) => {
        if (!match) return Promise.reject("A palavra-passe atual está errada");

        return bcrypt.hash(newPassword, config.saltRounds || 10).then((hashedPassword) => {
          user.password = hashedPassword;
          return user.save();
        });
      });
    });
  }

function autorize(scopes) {
    return (req, res, next) => {
      console.log("1. SCOPES PERMITIDOS:", scopes);
      console.log("2. ROLE QUE CHEGOU DO TOKEN:", req.roleUser);

      if (scopes.includes(req.roleUser)) {
        next();
      } else {
        res.status(403).json({ message: "Forbidden" });
      }
    };
  }
}

module.exports = UserService;
