const express = require("express");
const cookieParser = require("cookie-parser");
const multer = require("multer");
const path = require("path");
const Users = require("../data/users");
const scopes = require("../data/users/scopes");
const VerifyToken = require("../middleware/token");

const TYPES = { "image/png": ".png", "image/jpeg": ".jpg", "image/webp": ".webp", "application/pdf": ".pdf" };

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, "../images"),
    filename: (req, file, cb) => cb(null, Date.now() + TYPES[file.mimetype]),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, Boolean(TYPES[file.mimetype])),
}).single("file");

function UploadRouter() {
  const router = express();

  router.post(
    "/",
    cookieParser(),
    VerifyToken,
    Users.autorize([scopes.Admin, scopes.Gestor, scopes.Utilizador]),
    (req, res) => {
      upload(req, res, (err) => {
        if (err || !req.file) {
          return res.status(400).send({ message: "Ficheiro inválido (PNG, JPG, WEBP ou PDF até 5 MB)" });
        }
        res.status(201).send({ url: `/api/images/${req.file.filename}` });
      });
    }
  );

  return router;
}

module.exports = UploadRouter;
