let mongoose = require("mongoose");
let Schema = mongoose.Schema;

let OrderSchema = new Schema({
    session: { type: Schema.Types.ObjectId, ref: "VisitorSession", required: true },    // permite ao visitante consultar as encomendas da sua sessão
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    items: [{
        product: { type: Schema.Types.ObjectId, ref: "Product", required: true },

        name: { type: String, required: true },
        unitPrice: { type: Number, min: 0 },
        quantity: {
            type: Number,
            required: true,
        },
    }],
    total: { type: Number, required: true, min: 0 },
    paid: { type: Boolean, default: false },
    status: { type: String, enum: ["confirmed", "ready", "delivered"], default: "confirmed" },

});

let Order = mongoose.model("Order", OrderSchema);

module.exports = Order;