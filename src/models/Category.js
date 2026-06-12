const { Schema, model } = require("mongoose");

const categorySchema = new Schema({
  guildId: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String, default: "Sem descrição." },
  emoji: { type: String, default: "🎫" },
  discordCategoryId: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
});

module.exports = model("Category", categorySchema);
