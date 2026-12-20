const mongoose = require('mongoose');
const scopes = require('./scopes');

const RoleSchema = new mongoose.Schema({
  name: { type: String, required: true },
  scope: {
    type: String,
    enum: [scopes.Admin, scopes.Gestor, scopes.Utilizador],
    required: true
  }
});

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  phoneNumber: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: RoleSchema, default: { name: "Utilizador", scope: scopes.Utilizador } },
  status: { type: String, enum: ['pending', 'active'], default: 'pending' }
});

module.exports = mongoose.model('User', userSchema);
