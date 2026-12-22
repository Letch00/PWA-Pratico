let mongoose = require("mongoose");
let Schema = mongoose.Schema;

let PointOfInterestSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  image: { type: String },
  room: { type: Schema.Types.ObjectId, ref: "Room", required: true },
  published: { type: Boolean, default: false },
  documents: [{ name: String, url: String }],
  videos: [String],
  gallery: [String],

  // NOVO: configuração de apresentação no guia
  layout: {
    type: String,
    enum: ["image-featured", "image-text"],
    default: "image-featured",
  },
  visible: {
    description: { type: Boolean, default: true },
    gallery: { type: Boolean, default: true },
    video: { type: Boolean, default: false },
    documents: { type: Boolean, default: true },
  },
});

let PointOfInterest = mongoose.model("PointOfInterest", PointOfInterestSchema);

module.exports = PointOfInterest;