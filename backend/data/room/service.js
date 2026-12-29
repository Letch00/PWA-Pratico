function RoomService(RoomModel) {
    let service = {
        create,
        findAll,
        find,
        update,
        remove,
    };

    function create(room) {
        let newRoom = RoomModel(room);
        return save(newRoom);
    }

    function save(model) {
        return new Promise(function (resolve, reject) {
            model.save(function (err) {
                if (err) reject("Could not create the room");
                resolve({
                    message: "Room Created",
                    room: model,
                });
            });
        });
    }

    function findAll(pagination) {
        const { limit, skip } = pagination;

        return new Promise(function (resolve, reject) {
            RoomModel.find({}, {}, { skip, limit }, function (err, rooms) {
                if (err) reject(err);

                resolve(rooms);
            });
        }).then(async (rooms) => {
            const total = await RoomModel.count();

            return Promise.resolve({
                data: rooms,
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
            RoomModel.findById(id, function (err, room) {
                if (err) reject(err);

                resolve(room);
            });
        });
    }

    function update(id, room) {
        return new Promise(function (resolve, reject) {
            RoomModel.findByIdAndUpdate(
                id,
                {
                    name: room.name,
                    description: room.description,
                    available: room.available,
                },
                { new: true, runValidators: true },
                function (err, updatedRoom) {
                    if (err) return reject(err);
                    if (!updatedRoom) return reject("Room not found");

                    resolve(updatedRoom);
                }
            );
        });
    }

    
        function remove(id) {
        return new Promise(function (resolve, reject) {
            RoomModel.findByIdAndDelete(id, function (err) {
                if (err) return reject("Could not remove the room");

                resolve();
            });
        });
    }

    return service;
}

module.exports = RoomService;