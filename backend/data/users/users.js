const mongoose = require('mongoose');
let scopes = require("./scopes");

let Schema = mongoose.Schema;

let RoleSchema = new Schema({
  name: { type: String, required: true },
  scope: [
    {
      type: String,
      enum: [scopes.Admin, scopes.Manager, scopes.User, scopes.Visitor],
    },
  ],
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  age: { type: Number },
  role: { type: RoleSchema },
  status: { type: String, default: 'pending' } // pending ou active; o registo público cria contas pendentes que o administrador aprova |
});

module.exports = mongoose.model('User', userSchema);