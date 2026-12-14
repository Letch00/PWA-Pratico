const Users = require('../data/users');

module.exports = (req, res, next) => {
  console.log(req.cookies)
  let token = req.cookies.token;

  if (!token) {
    return res.status(401).send({ auth: false, message: 'No token provided.' })
  }

  Users.verifyToken(token)
    .then((decoded) => {
      console.log("TOKEN LIDO PELO SERVIDOR:", decoded); // <-- Vê o que sai no terminal!
      req.id = decoded.id;
      req.roleUser = decoded.role;
      next();
    })
};