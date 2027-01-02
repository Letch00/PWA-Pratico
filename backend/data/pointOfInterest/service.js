function PointOfInterestService(PoiModel) {
  let service = {
    create,
    findAll,
    find,
    update,
    remove,
  };

  function create(poi) {
    let newPoi = PoiModel(poi);
    return save(newPoi);
  }

  function save(model) {
    return new Promise(function (resolve, reject) {
      model.save(function (err) {
        if (err) reject("Could not create the point of interest");
        resolve({
          message: "Point Created",
          point: model,
        });
      });
    });
  }

  function findAll(pagination, filter = {}) {
    const { limit, skip, sort } = pagination;

    return new Promise(function (resolve, reject) {
      PoiModel.find(filter, {}, { skip, limit, sort }, function (err, points) {
        if (err) reject(err);
        resolve(points);
      });
    }).then(async (points) => {
      const total = await PoiModel.count(filter);

      return Promise.resolve({
        data: points,
        pagination: {
          pageSize: limit,
          page: Math.floor(skip / limit),
          hasMore: skip + limit < total,
          total: total,
        },
      });
    });
  }

  function find(id) {
    return new Promise(function (resolve, reject) {
      PoiModel.findById(id)
        .populate("room")
        .exec(function (err, point) {
          if (err) return reject(err);
          resolve(point);
        });
    });
  }

  function update(id, values) {
    return new Promise(function (resolve, reject) {
      PoiModel.findByIdAndUpdate(id, values, { new: true }, function (err, point) {
        if (err) reject(err);
        if (!point) reject("Point not found");
        resolve(point);
      });
    });
  }

  function remove(id) {
    return new Promise(function (resolve, reject) {
      PoiModel.findByIdAndDelete(id, function (err, point) {
        if (err) reject(err);
        if (!point) reject("Point not found");
        resolve(point);
      });
    });
  }

  return service;
}

module.exports = PointOfInterestService;