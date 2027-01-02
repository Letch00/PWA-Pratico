let AuthAPI = require('./server/auth');
let RoomAPI = require('./server/room');
let PointAPI = require('./server/pointOfInterest');
let VisitsAPI = require('./server/visits');
let OrderAPI = require('./server/order');
let UsersAPI = require('./server/users')
let RouteAPI = require('./server/route');
let MuseumAPI = require('./server/museum');
let ProductAPI = require('./server/product');
let SurveyAPI = require('./server/survey');
let RatingAPI = require('./server/rating');
let MessageAPI = require('./server/message');

const express = require('express');

let UploadAPI = require('./server/upload');

let ChallengeAPI = require('./server/challenge');

function init(io) {
    let api = express();

    api.use('/upload', UploadAPI());
    api.use('/challenges', ChallengeAPI());
    api.use('/auth', AuthAPI());
    api.use('/users', UsersAPI(io));
    api.use('/rooms', RoomAPI());
    api.use('/points', PointAPI());
    api.use('/visits', VisitsAPI());
    api.use('/orders', OrderAPI(io));
    api.use('/routes', RouteAPI());
    api.use('/museum', MuseumAPI());
    api.use('/products', ProductAPI(io));
    api.use('/surveys', SurveyAPI());
    api.use('/ratings', RatingAPI());
    api.use('/messages', MessageAPI(io));

    return api;
}

module.exports = {
    init: init,
}