const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, EmbedBuilder } = require("discord.js");
const GuildConfig = require("../../models/GuildConfig");

async function showEditPanelModal(interaction) {
  const cfg = await GuildConfig.findOne({ guildId: interaction.guild.id }) || {};

  const modal = new ModalBuilder()
    .setCustomId("modal_edit_panel")
    .setTitle("✏️ Editar Painel de Tickets");

  const title = new TextInputBuilder()
    .setCustomId("panel_title")
    .setLabel("Título do painel")
    .setStyle(TextInputStyle.Short)
    .setRequired(true)
    .setMaxLength(100)
    .setValue(cfg.panelTitle || "🎫 Central de Suporte");

  const description = new TextInputBuilder()
    .setCustomId("panel_description")
    .setLabel("Descrição do painel")
    .setStyle(TextInputStyle.Paragraph)
    .setRequired(true)
    .setMaxLength(2000)
    .setValue(cfg.panelDescription || "Selecione uma categoria abaixo para abrir um ticket.");

  const color = new TextInputBuilder()
    .setCustomId("panel_color")
    .setLabel("Cor da embed (hex, ex: #5865F2)")
    .setStyle(TextInputStyle.Short)
    .setRequired(false)
    .setMaxLength(7)
    .setValue(cfg.panelColor || "#5865F2");

  const image = new TextInputBuilder()
    .setCustomId("panel_image")
    .setLabel("URL da imagem (deixe vazio para remover)")
    .setStyle(TextInputStyle.Short)
    .setRequired(false)
    .setMaxLength(500)
    .setValue(cfg.panelImage || "");

  const footer = new TextInputBuilder()
    .setCustomId("panel_footer")
    .setLabel("Rodapé do painel")
    .setStyle(TextInputStyle.Short)
    .setRequired(false)
    .setMaxLength(100)
    .setValue(cfg.panelFooter || "Tickets • Sistema de Suporte");

  modal.addComponents(
    new ActionRowBuilder().addComponents(title),
    new ActionRowBuilder().addComponents(description),
    new ActionRowBuilder().addComponents(color),
    new ActionRowBuilder().addComponents(image),
    new ActionRowBuilder().addComponents(footer)
  );

  await interaction.showModal(modal);
}

async function handleEditPanelSubmit(interaction) {
  const title = interaction.fields.getTextInputValue("panel_title");
  const description = interaction.fields.getTextInputValue("panel_description");
  const color = interaction.fields.getTextInputValue("panel_color") || "#5865F2";
  const image = interaction.fields.getTextInputValue("panel_image") || null;
  const footer = interaction.fields.getTextInputValue("panel_footer") || "Tickets • Sistema de Suporte";

  const hexRegex = /^#[0-9A-Fa-f]{6}$/;
  if (!hexRegex.test(color)) {
    return interaction.reply({ content: "❌ Cor inválida! Use o formato hex, ex: `#5865F2`", ephemeral: true });
  }

  await GuildConfig.findOneAndUpdate(
    { guildId: interaction.guild.id },
    { panelTitle: title, panelDescription: description, panelColor: color, panelImage: image, panelFooter: footer },
    { upsert: true }
  );

  const embed = new EmbedBuilder()
    .setTitle("✅ Painel atualizado!")
    .setDescription("As configurações do painel foram salvas com sucesso.\nUse **Enviar Painel** para publicar as alterações.")
    .setColor("#57F287");

  await interaction.reply({ embeds: [embed], ephemeral: true });
}

module.exports = { showEditPanelModal, handleEditPanelSubmit };
