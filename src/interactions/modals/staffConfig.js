const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  EmbedBuilder,
} = require("discord.js");
const GuildConfig = require("../../models/GuildConfig");

async function showStaffConfigModal(interaction) {
  const cfg = await GuildConfig.findOne({ guildId: interaction.guild.id }) || {};

  const modal = new ModalBuilder()
    .setCustomId("modal_config_staff")
    .setTitle("👥 Configurar Staff");

  modal.addComponents(
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("staff_role_id")
        .setLabel("ID do cargo de Staff")
        .setStyle(TextInputStyle.Short)
        .setRequired(false)
        .setMaxLength(30)
        .setPlaceholder("Ex: 1234567890123456789")
        .setValue(cfg.staffRoleId || "")
    ),
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("admin_role_id")
        .setLabel("ID do cargo de Administrador")
        .setStyle(TextInputStyle.Short)
        .setRequired(false)
        .setMaxLength(30)
        .setPlaceholder("Ex: 1234567890123456789")
        .setValue(cfg.adminRoleId || "")
    )
  );

  await interaction.showModal(modal);
}

async function handleStaffConfigSubmit(interaction) {
  const staffRoleId = interaction.fields.getTextInputValue("staff_role_id") || null;
  const adminRoleId = interaction.fields.getTextInputValue("admin_role_id") || null;

  if (staffRoleId && !interaction.guild.roles.cache.has(staffRoleId)) {
    return interaction.reply({ content: "❌ ID do cargo de Staff inválido.", ephemeral: true });
  }
  if (adminRoleId && !interaction.guild.roles.cache.has(adminRoleId)) {
    return interaction.reply({ content: "❌ ID do cargo de Administrador inválido.", ephemeral: true });
  }

  await GuildConfig.findOneAndUpdate(
    { guildId: interaction.guild.id },
    { staffRoleId, adminRoleId },
    { upsert: true }
  );

  const embed = new EmbedBuilder()
    .setTitle("✅ Staff configurada!")
    .setColor("#57F287")
    .addFields(
      { name: "👥 Cargo Staff", value: staffRoleId ? `<@&${staffRoleId}>` : "Não definido", inline: true },
      { name: "🛡️ Cargo Admin", value: adminRoleId ? `<@&${adminRoleId}>` : "Não definido", inline: true }
    );

  await interaction.reply({ embeds: [embed], ephemeral: true });
}

module.exports = { showStaffConfigModal, handleStaffConfigSubmit };
