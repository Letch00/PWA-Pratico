const Ratings = require('./ratings');
const RatingsService = require('./service');

const service = RatingsService(Ratings);

module.exports = service;