const mongoose = require('mongoose');
const VisitorSession = require('../data/visitorSession/visitorSession');

module.exports = async function (req, res, next) {
    try {
        const token = req.headers['x-visitor-token'];

        if (!token) {
            return res.status(401).send({ message: 'Visitor token not provided' });
        }

        if (!mongoose.Types.ObjectId.isValid(req.params.sessionId)) {
            return res.status(400).send({ message: 'Invalid session ID' });
        }

        const session = await VisitorSession.findOne({
            _id: req.params.sessionId,
            token: token
        });

        if (!session) {
            return res.status(401).send({ message: 'Invalid visitor session' });
        }

        req.visitorSession = session;
        next();

    } catch (err) {
        res.status(500).send({ message: 'Could not validate visitor session' });
    }
};