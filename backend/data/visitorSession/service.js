const crypto = require("crypto");
const mongoose = require("mongoose");

function VisitorSessionService(SessionModel) {
  let service = {
    create,
    find,
    markVisited,
  };

  function create() {
    let newSession = SessionModel({
      token: crypto.randomBytes(24).toString("hex"),
    });
    return save(newSession);
  }

  function save(model) {
    return new Promise(function (resolve, reject) {
      model.save(function (err) {
        if (err) reject("Could not start the visit session");

        resolve({
          message: "Session Created",
          session: model,
        });
      });
    });
  }

  function find(id) {
    return new Promise(function (resolve, reject) {
      SessionModel.findById(id, function (err, session) {
        if (err) reject(err);

        resolve(session);
      });
    });
  }

  function markVisited(sessionId, pointId) {
  const Point = mongoose.model("PointOfInterest");
  const Route = mongoose.model("Route");

  return find(sessionId).then((session) => {
    if (!session) return Promise.reject("Session not found");

    return Point.findById(pointId).then((point) => {
      if (!point || !point.published) return Promise.reject("Point not found");

      const visited = session.visitedPoints.map(String);
      if (!visited.includes(String(pointId))) session.visitedPoints.push(pointId); // não repete

      return Route.find({ points: pointId, published: true }).then((routes) => {
        const nowVisited = session.visitedPoints.map(String);

        routes.forEach((route) => {
          const done = route.points.every((p) => nowVisited.includes(String(p)));
          const hasBadge = session.badges.some((b) => String(b.route) === String(route._id));
          if (done && !hasBadge) session.badges.push({ route: route._id });
        });

        return session.save();
      });
    });
  });
}

  return service;
}

module.exports = VisitorSessionService;