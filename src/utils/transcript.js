const { EmbedBuilder, AttachmentBuilder } = require("discord.js");
const GuildConfig = require("../models/GuildConfig");

async function generateTranscript(channel, ticket) {
  const messages = await channel.messages.fetch({ limit: 100 });
  const sorted = [...messages.values()].reverse();

  let html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Transcrição — Ticket #${ticket.number}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #313338; color: #dbdee1; font-family: 'gg sans', 'Noto Sans', Whitney, 'Helvetica Neue', Helvetica, Roboto, Arial, sans-serif; padding: 20px; }
  .header { background: #2b2d31; border-radius: 8px; padding: 20px; margin-bottom: 20px; display: flex; align-items: center; gap: 16px; }
  .header h1 { font-size: 20px; font-weight: 700; color: #fff; }
  .header p { font-size: 14px; color: #949ba4; margin-top: 4px; }
  .badge { background: #5865f2; color: white; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
  .messages { display: flex; flex-direction: column; gap: 2px; }
  .message { padding: 8px 12px; border-radius: 4px; display: flex; gap: 12px; }
  .message:hover { background: #2e3035; }
  .avatar { width: 40px; height: 40px; border-radius: 50%; background: #5865f2; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 16px; color: #fff; }
  .content { flex: 1; min-width: 0; }
  .author { font-weight: 600; color: #fff; font-size: 15px; }
  .author .time { font-size: 11px; color: #949ba4; font-weight: 400; margin-left: 8px; }
  .text { font-size: 14px; color: #dbdee1; line-height: 1.5; word-break: break-word; margin-top: 2px; }
  .attachment { color: #00a8fc; font-size: 13px; margin-top: 4px; }
  .system { color: #949ba4; font-style: italic; font-size: 13px; padding: 4px 12px; }
  .embed { background: #2b2d31; border-left: 4px solid #5865f2; padding: 12px; border-radius: 4px; margin-top: 6px; max-width: 520px; }
  .embed-title { font-weight: 700; font-size: 15px; color: #fff; margin-bottom: 4px; }
  .embed-desc { font-size: 14px; color: #dbdee1; }
  .footer { text-align: center; color: #4e5058; font-size: 12px; margin-top: 24px; padding-top: 16px; border-top: 1px solid #3f4248; }
</style>
</head>
<body>
<div class="header">
  <div>
    <h1>🎫 Ticket #${ticket.number} — ${ticket.categoryName}</h1>
    <p>Dono: ${ticket.ownerId} &nbsp;•&nbsp; Criado em: ${new Date(ticket.createdAt).toLocaleString("pt-BR")}</p>
  </div>
  <span class="badge">${ticket.status === "open" ? "Aberto" : "Fechado"}</span>
</div>
<div class="messages">`;

  for (const msg of sorted) {
    if (msg.author.bot && msg.embeds.length > 0 && !msg.content) continue;

    const time = new Date(msg.createdTimestamp).toLocaleString("pt-BR");
    const initial = msg.author.username.charAt(0).toUpperCase();

    let contentHtml = "";
    if (msg.content) {
      contentHtml = `<div class="text">${escapeHtml(msg.content)}</div>`;
    }
    if (msg.embeds.length > 0) {
      for (const embed of msg.embeds) {
        const color = embed.color ? `#${embed.color.toString(16).padStart(6, "0")}` : "#5865f2";
        contentHtml += `<div class="embed" style="border-left-color:${color}">`;
        if (embed.title) contentHtml += `<div class="embed-title">${escapeHtml(embed.title)}</div>`;
        if (embed.description) contentHtml += `<div class="embed-desc">${escapeHtml(embed.description)}</div>`;
        contentHtml += `</div>`;
      }
    }
    if (msg.attachments.size > 0) {
      for (const att of msg.attachments.values()) {
        contentHtml += `<div class="attachment">📎 ${escapeHtml(att.name)}</div>`;
      }
    }

    html += `
<div class="message">
  <div class="avatar">${initial}</div>
  <div class="content">
    <span class="author">${escapeHtml(msg.author.username)}<span class="time">${time}</span></span>
    ${contentHtml}
  </div>
</div>`;
  }

  html += `</div>
<div class="footer">Gerado por Ticket Bot • ${new Date().toLocaleString("pt-BR")}</div>
</body></html>`;

  return Buffer.from(html, "utf-8");
}

async function sendTranscript(guild, ticket, channel) {
  try {
    const cfg = await GuildConfig.findOne({ guildId: guild.id });
    const targetChannelId = cfg?.transcriptChannelId || cfg?.logsChannelId;
    if (!targetChannelId) return;

    const logChannel = guild.channels.cache.get(targetChannelId);
    if (!logChannel) return;

    const buf = await generateTranscript(channel, ticket);
    const attachment = new AttachmentBuilder(buf, {
      name: `transcript-ticket-${ticket.number}.html`,
    });

    const embed = new EmbedBuilder()
      .setTitle(`📄 Transcrição — Ticket #${ticket.number}`)
      .setColor("#5865F2")
      .addFields(
        { name: "📂 Categoria", value: ticket.categoryName, inline: true },
        { name: "👤 Dono", value: `<@${ticket.ownerId}>`, inline: true },
        { name: "📅 Criado em", value: new Date(ticket.createdAt).toLocaleString("pt-BR"), inline: false }
      )
      .setTimestamp();

    await logChannel.send({ embeds: [embed], files: [attachment] });
  } catch (err) {
    console.error("Erro ao enviar transcrição:", err);
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/\n/g, "<br>");
}

module.exports = { generateTranscript, sendTranscript };
