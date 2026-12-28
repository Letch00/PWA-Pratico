
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const OrderSchema = new Schema({
    session: { type: Schema.Types.ObjectId, ref: "VisitorSession", required: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, trim: true, lowercase: true },
    items: [{
        product: {
            type: Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },
        name: {
            type: String,
            required: true
        },
        unitPrice: {
            type: Number,
            required: true,
            min: 0
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
            validate: Number.isInteger
        }
    }],
    total: { type: Number, required: true, min: 0 },
    paid: { type: Boolean, default: false },
    status: { type: String, enum: ["confirmed", "ready", "delivered"], default: "confirmed" }
}, { timestamps: true });

module.exports = mongoose.model("Order", OrderSchema);
