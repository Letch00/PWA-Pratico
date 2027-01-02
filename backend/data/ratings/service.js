function RatingService(RatingModel) {
    let service = {
        create,
        findAll,
        find,
        average,
        findBySession,
        remove,
    };

    function create(rating) {
        let newRating = RatingModel(rating);
        return save(newRating);
    }

    function save(model) {
        return new Promise(function (resolve, reject) {
            model.save(function (err) {
                if (err) reject("Could not create the rating");
                resolve({
                    message: "Rating Created",
                    rating: model,
                });
            });
        });
    }

    function findAll(pagination) {
        const { limit, skip } = pagination;

        return new Promise(function (resolve, reject) {
            RatingModel.find({}, {}, { skip, limit, sort: { createdAt: -1 } }, function (err, ratings) {
                if (err) reject(err);

                resolve(ratings);
            });
        }).then(async (ratings) => {
            const total = await RatingModel.count();

            return Promise.resolve({
                data: ratings,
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
            RatingModel.findById(id, function (err, rating) {
                if (err) reject(err);

                resolve(rating);
            });
        });
    }

    // média das notas e número de avaliações
    function average() {
        return new Promise(function (resolve, reject) {
            RatingModel.find({}, function (err, ratings) {
                if (err) return reject(err);

                let sum = 0;
                ratings.forEach((rating) => {
                    sum += rating.score;
                });

                resolve({
                    total: ratings.length,
                    average: ratings.length ? Number((sum / ratings.length).toFixed(1)) : 0,
                });
            });
        });
    }

    function findBySession(session) {
    return new Promise(function (resolve, reject) {
        RatingModel.findOne({ session }, function (err, rating) {
            if (err) return reject(err);
            resolve(rating);
        });
    });
}

    function remove(id) {
        return RatingModel.findByIdAndDelete(id);
    }

    return service;
}

module.exports = RatingService;