function MuseumService(MuseumModel) {
  let service = {
    create,
    find,
    update,
  };

  function create(museum) {
    let newMuseum = MuseumModel(museum);
    return save(newMuseum);
  }

  function save(model) {
    return new Promise(function (resolve, reject) {
      model.save(function (err) {
        if (err) reject("Could not save the museum data");

        resolve({
          message: "Museum saved",
          museum: model,
        });
      });
    });
  }

  function find() {
    return new Promise(function (resolve, reject) {
      MuseumModel.findOne({}, function (err, museum) {
        if (err) reject(err);

        resolve(museum);
      });
    });
  }

    function update(id, museum) {
    return new Promise(function (resolve, reject) {
      MuseumModel.findByIdAndUpdate(
        id,
        {
          name: museum.name,
          description: museum.description,
          hourAvailable: museum.hourAvailable,
          image: museum.image,
          contacts: museum.contacts,
        },
        { new: true, runValidators: true },
        function (err, updated) {
          if (err) return reject(err);
          if (!updated) return reject("Museum not found");

          resolve(updated);
        }
      );
    });
  }

  

  return service;
}

module.exports = MuseumService;