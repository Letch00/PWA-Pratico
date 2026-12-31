let mongoose = require("mongoose");
let Schema = mongoose.Schema;

let MessageSchema = new Schema({
    session: { type: Schema.Types.ObjectId, ref: "VisitorSession", required: true, index: true }, // a conversa pertence à sessão do visitante
    author: { type: String, enum: ["visitor", "staff"], required: true },
    user: { type: Schema.Types.ObjectId, ref: "User" }, // membro da equipa que respondeu (só quando author é "staff")
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    read: { type: Boolean, default: false }, // lida pelo destinatário
});

let Message = mongoose.model("Message", MessageSchema);

module.exports = Message;