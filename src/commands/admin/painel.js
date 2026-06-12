const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
} = require("discord.js");
const GuildConfig = require("../../models/GuildConfig");
const { isAdmin } = require("../../utils/ticketUtils");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("painel")
    .setDescription("Abre o painel administrativo do sistema de tickets.")
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    const isAdm = await isAdmin(interaction.member, interaction.guild.id);
    if (!isAdm) {
      return interaction.reply({
        content: "❌ Você não tem permissão para usar este comando.",
        ephemeral: true,
      });
    }

    await GuildConfig.findOneAndUpdate(
      { guildId: interaction.guild.id },
      { $setOnInsert: { guildId: interaction.guild.id } },
      { upsert: true, new: true }
    );

    const embed = new EmbedBuilder()
      .setTitle("⚙️ Painel Administrativo")
      .setDescription(
        "Gerencie o sistema de tickets do servidor através dos botões abaixo."
      )
      .setColor("#5865F2")
      .addFields(
        {
          name: "📤 Enviar Painel",
          value: "Envia o painel de tickets para o canal configurado.",
          inline: true,
        },
        {
          name: "✏️ Editar Painel",
          value: "Edita as informações do painel de tickets.",
          inline: true,
        },
        {
          name: "📂 Gerenciar Categorias",
          value: "Cria, edita ou exclui categorias de tickets.",
          inline: true,
        },
        {
          name: "👥 Configurar Staff",
          value: "Define os cargos de staff e administrador.",
          inline: true,
        },
        {
          name: "📋 Configurar Logs",
          value: "Define o canal de logs e transcrições.",
          inline: true,
        }
      )
      .setFooter({ text: "Painel Administrativo • Sistema de Tickets" })
      .setTimestamp();

    const row1 = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("admin_send_panel")
        .setLabel("Enviar Painel")
        .setEmoji("📤")
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId("admin_edit_panel")
        .setLabel("Editar Painel")
        .setEmoji("✏️")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId("admin_manage_categories")
        .setLabel("Gerenciar Categorias")
        .setEmoji("📂")
        .setStyle(ButtonStyle.Secondary)
    );

    const row2 = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("admin_config_staff")
        .setLabel("Configurar Staff")
        .setEmoji("👥")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId("admin_config_logs")
        .setLabel("Configurar Logs")
        .setEmoji("📋")
        .setStyle(ButtonStyle.Secondary)
    );

    await interaction.reply({
      embeds: [embed],
      components: [row1, row2],
      ephemeral: true,
    });
  },
};
