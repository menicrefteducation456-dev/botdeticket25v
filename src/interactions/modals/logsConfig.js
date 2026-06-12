const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  EmbedBuilder,
} = require("discord.js");
const GuildConfig = require("../../models/GuildConfig");

async function showLogsConfigModal(interaction) {
  const cfg = await GuildConfig.findOne({ guildId: interaction.guild.id }) || {};

  const modal = new ModalBuilder()
    .setCustomId("modal_config_logs")
    .setTitle("📋 Configurar Logs");

  modal.addComponents(
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("logs_channel_id")
        .setLabel("ID do canal de logs")
        .setStyle(TextInputStyle.Short)
        .setRequired(false)
        .setMaxLength(30)
        .setPlaceholder("Ex: 1234567890123456789")
        .setValue(cfg.logsChannelId || "")
    ),
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("transcript_channel_id")
        .setLabel("ID do canal de transcrições (opcional)")
        .setStyle(TextInputStyle.Short)
        .setRequired(false)
        .setMaxLength(30)
        .setPlaceholder("Deixe vazio para usar o canal de logs")
        .setValue(cfg.transcriptChannelId || "")
    ),
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("panel_channel_id")
        .setLabel("ID do canal para enviar o painel")
        .setStyle(TextInputStyle.Short)
        .setRequired(false)
        .setMaxLength(30)
        .setPlaceholder("Ex: 1234567890123456789")
        .setValue(cfg.panelChannelId || "")
    )
  );

  await interaction.showModal(modal);
}

async function handleLogsConfigSubmit(interaction) {
  const logsChannelId = interaction.fields.getTextInputValue("logs_channel_id") || null;
  const transcriptChannelId = interaction.fields.getTextInputValue("transcript_channel_id") || null;
  const panelChannelId = interaction.fields.getTextInputValue("panel_channel_id") || null;

  const validate = (id) => !id || interaction.guild.channels.cache.has(id);

  if (!validate(logsChannelId)) return interaction.reply({ content: "❌ ID do canal de logs inválido.", ephemeral: true });
  if (!validate(transcriptChannelId)) return interaction.reply({ content: "❌ ID do canal de transcrições inválido.", ephemeral: true });
  if (!validate(panelChannelId)) return interaction.reply({ content: "❌ ID do canal do painel inválido.", ephemeral: true });

  await GuildConfig.findOneAndUpdate(
    { guildId: interaction.guild.id },
    { logsChannelId, transcriptChannelId, panelChannelId },
    { upsert: true }
  );

  const embed = new EmbedBuilder()
    .setTitle("✅ Canais configurados!")
    .setColor("#57F287")
    .addFields(
      { name: "📋 Logs", value: logsChannelId ? `<#${logsChannelId}>` : "Não definido", inline: true },
      { name: "📄 Transcrições", value: transcriptChannelId ? `<#${transcriptChannelId}>` : "Mesmo canal de logs", inline: true },
      { name: "📤 Painel", value: panelChannelId ? `<#${panelChannelId}>` : "Não definido", inline: true }
    );

  await interaction.reply({ embeds: [embed], ephemeral: true });
}

module.exports = { showLogsConfigModal, handleLogsConfigSubmit };
