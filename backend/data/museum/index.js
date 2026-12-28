const Museum = require('./museum');
const MusuemsService = require('./service');

const service = MusuemsService(Museum);

module.exports = service;