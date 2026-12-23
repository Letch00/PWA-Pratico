function RouteService(RouteModel) {
  let service = {
    create,
    findAll,
    find,
    update,
    remove,
  };

  function create(route) {
    let newRoute = RouteModel(route);
    return save(newRoute);
  }

  function save(model) {
    return new Promise(function (resolve, reject) {
      model.save(function (err) {
        if (err) reject("Could not create the route");

        resolve({
          message: "Route Created",
          route: model,
        });
      });
    });
  }

  // os pontos vêm preenchidos (populate) para a lista poder mostrar a imagem
  function findAll(pagination, filter = {}) {
    const { limit, skip } = pagination;

    return new Promise(function (resolve, reject) {
      RouteModel.find(filter, {}, { skip, limit })
        .populate("points", "title image")
        .exec(function (err, routes) {
          if (err) reject(err);

          resolve(routes);
        });
    }).then(async (routes) => {
      const total = await RouteModel.count(filter);

      return Promise.resolve({
        data: routes,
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
      RouteModel.findById(id)
        .populate("points", "title image description")
        .exec(function (err, route) {
          if (err) reject(err);

          resolve(route);
        });
    });
  }

  function update(id, route) {
    return new Promise(function (resolve, reject) {
      // só atualiza os campos que vieram no pedido
      const values = {};
      ["name", "description", "estimatedMinutes", "points", "published"].forEach((field) => {
        if (route[field] !== undefined) values[field] = route[field];
      });

      RouteModel.findByIdAndUpdate(
        id,
        values,
        { new: true, runValidators: true },
        function (err, routeUpdated) {
          if (err) return reject(err);
          if (!routeUpdated) return reject("Route not found");

          resolve(routeUpdated);
        }
      );
    });
  }

  function remove(id) {
    return new Promise(function (resolve, reject) {
      RouteModel.findByIdAndDelete(id, function (err) {
        if (err) reject("Could not remove the route");

        resolve();
      });
    });
  }

  return service;
}

module.exports = RouteService;
