const { Schema, model } = require("mongoose");

const ticketSchema = new Schema({
  guildId: { type: String, required: true },
  channelId: { type: String, required: true, unique: true },
  number: { type: Number, required: true },
  ownerId: { type: String, required: true },
  categoryId: { type: String, required: true },
  categoryName: { type: String, required: true },
  claimedBy: { type: String, default: null },
  members: { type: [String], default: [] },
  status: {
    type: String,
    enum: ["open", "closed"],
    default: "open",
  },
  createdAt: { type: Date, default: Date.now },
  closedAt: { type: Date, default: null },
  panelMessageId: { type: String, default: null },
});

module.exports = model("Ticket", ticketSchema);
