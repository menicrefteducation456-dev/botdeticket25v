const { EmbedBuilder } = require("discord.js");
const GuildConfig = require("../models/GuildConfig");

async function sendLog(guild, type, data) {
  try {
    const cfg = await GuildConfig.findOne({ guildId: guild.id });
    if (!cfg || !cfg.logsChannelId) return;

    const channel = guild.channels.cache.get(cfg.logsChannelId);
    if (!channel) return;

    const colors = {
      open: "#57F287",
      close: "#ED4245",
      reopen: "#FEE75C",
      delete: "#4f545c",
      claim: "#00B0F4",
      add: "#57F287",
      remove: "#ED4245",
    };

    const titles = {
      open: "🎫 Ticket Aberto",
      close: "🔒 Ticket Fechado",
      reopen: "🔓 Ticket Reaberto",
      delete: "🗑️ Ticket Excluído",
      claim: "✋ Ticket Assumido",
      add: "➕ Membro Adicionado",
      remove: "➖ Membro Removido",
    };

    const embed = new EmbedBuilder()
      .setTitle(titles[type] || "📋 Log")
      .setColor(colors[type] || "#5865F2")
      .setTimestamp();

    const fields = [];
    if (data.ticket) {
      fields.push(
        { name: "🎫 Ticket", value: `#${data.ticket.number} — <#${data.ticket.channelId}>`, inline: true },
        { name: "📂 Categoria", value: data.ticket.categoryName, inline: true },
        { name: "👤 Dono", value: `<@${data.ticket.ownerId}>`, inline: true }
      );
    }
    if (data.user) {
      fields.push({ name: "🔧 Responsável", value: `<@${data.user.id}>`, inline: true });
    }
    if (data.target) {
      fields.push({ name: "🎯 Alvo", value: `<@${data.target.id}>`, inline: true });
    }
    if (data.extra) {
      fields.push({ name: "📝 Info", value: data.extra, inline: false });
    }

    embed.addFields(fields);

    await channel.send({ embeds: [embed] });
  } catch {}
}

module.exports = { sendLog };
