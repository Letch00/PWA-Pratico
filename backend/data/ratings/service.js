function RatingService(RatingModel) {
    let service = {
        create,
        findAll,
        find,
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
            RatingModel.find({}, {}, { skip, limit }, function (err, ratings) {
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

    return service;
}

module.exports = RatingService;