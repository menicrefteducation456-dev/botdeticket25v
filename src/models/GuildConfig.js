const { Schema, model } = require("mongoose");

const guildConfigSchema = new Schema({
  guildId: { type: String, required: true, unique: true },

  // Cargos
  staffRoleId: { type: String, default: null },
  adminRoleId: { type: String, default: null },

  // Canais
  logsChannelId: { type: String, default: null },
  transcriptChannelId: { type: String, default: null },

  // Painel
  panelTitle: { type: String, default: "🎫 Central de Suporte" },
  panelDescription: {
    type: String,
    default:
      "Selecione uma categoria abaixo para abrir um ticket. Nossa equipe irá atendê-lo em breve!",
  },
  panelColor: { type: String, default: "#5865F2" },
  panelImage: { type: String, default: null },
  panelFooter: { type: String, default: "Tickets • Sistema de Suporte" },
  panelChannelId: { type: String, default: null },
  panelMessageId: { type: String, default: null },

  // Contador de tickets
  ticketCount: { type: Number, default: 0 },
});

module.exports = model("GuildConfig", guildConfigSchema);
