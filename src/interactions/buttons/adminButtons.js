const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
} = require("discord.js");
const GuildConfig = require("../../models/GuildConfig");
const Category = require("../../models/Category");
const { showEditPanelModal } = require("../modals/editPanel");
const { showManageCategories } = require("../modals/categoryModals");
const { showStaffConfigModal } = require("../modals/staffConfig");
const { showLogsConfigModal } = require("../modals/logsConfig");
const { isAdmin } = require("../../utils/ticketUtils");

async function handleSendPanel(interaction) {
  const adm = await isAdmin(interaction.member, interaction.guild.id);
  if (!adm) return interaction.reply({ content: "❌ Sem permissão.", ephemeral: true });

  const cfg = await GuildConfig.findOne({ guildId: interaction.guild.id });
  if (!cfg || !cfg.panelChannelId) {
    return interaction.reply({
      content:
        "❌ Canal do painel não configurado. Use **Configurar Logs** para definir o canal.",
      ephemeral: true,
    });
  }

  const channel = interaction.guild.channels.cache.get(cfg.panelChannelId);
  if (!channel) {
    return interaction.reply({ content: "❌ Canal não encontrado.", ephemeral: true });
  }

  const categories = await Category.find({ guildId: interaction.guild.id });
  if (categories.length === 0) {
    return interaction.reply({
      content: "❌ Nenhuma categoria criada. Crie ao menos uma categoria antes de enviar o painel.",
      ephemeral: true,
    });
  }

  const embed = new EmbedBuilder()
    .setTitle(cfg.panelTitle)
    .setDescription(cfg.panelDescription)
    .setColor(cfg.panelColor)
    .setFooter({ text: cfg.panelFooter })
    .setTimestamp();

  if (cfg.panelImage) embed.setImage(cfg.panelImage);

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId("ticket_open_select")
    .setPlaceholder("📂 Selecione uma categoria...")
    .addOptions(
      categories.map((c) =>
        new StringSelectMenuOptionBuilder()
          .setLabel(c.name)
          .setDescription(c.description.slice(0, 100))
          .setValue(c._id.toString())
          .setEmoji(c.emoji)
      )
    );

  const row = new ActionRowBuilder().addComponents(selectMenu);

  if (cfg.panelMessageId) {
    try {
      const old = await channel.messages.fetch(cfg.panelMessageId);
      await old.delete();
    } catch {}
  }

  const msg = await channel.send({ embeds: [embed], components: [row] });
  cfg.panelMessageId = msg.id;
  await cfg.save();

  await interaction.reply({
    content: `✅ Painel enviado em <#${channel.id}>!`,
    ephemeral: true,
  });
}

module.exports = {
  handleSendPanel,
  handleEditPanel: showEditPanelModal,
  handleManageCategories: showManageCategories,
  handleConfigStaff: showStaffConfigModal,
  handleConfigLogs: showLogsConfigModal,
};
