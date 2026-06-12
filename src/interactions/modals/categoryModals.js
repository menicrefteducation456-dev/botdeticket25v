const {
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  ActionRowBuilder,
  EmbedBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
} = require("discord.js");
const Category = require("../../models/Category");

async function showCreateCategoryModal(interaction) {
  const modal = new ModalBuilder()
    .setCustomId("modal_create_category")
    .setTitle("➕ Criar Categoria");

  modal.addComponents(
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("cat_emoji")
        .setLabel("Emoji da categoria")
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMaxLength(10)
        .setPlaceholder("Ex: 🎫")
    ),
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("cat_name")
        .setLabel("Nome da categoria")
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMaxLength(50)
        .setPlaceholder("Ex: Suporte Geral")
    ),
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("cat_description")
        .setLabel("Descrição da categoria")
        .setStyle(TextInputStyle.Paragraph)
        .setRequired(false)
        .setMaxLength(200)
        .setPlaceholder("Ex: Abra um ticket para obter suporte geral.")
    ),
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("cat_discord_category")
        .setLabel("ID da categoria do Discord (opcional)")
        .setStyle(TextInputStyle.Short)
        .setRequired(false)
        .setMaxLength(30)
        .setPlaceholder("Ex: 1234567890123456789")
    )
  );

  await interaction.showModal(modal);
}

async function handleCreateCategorySubmit(interaction) {
  const emoji = interaction.fields.getTextInputValue("cat_emoji");
  const name = interaction.fields.getTextInputValue("cat_name");
  const description = interaction.fields.getTextInputValue("cat_description") || "Sem descrição.";
  const discordCategoryId = interaction.fields.getTextInputValue("cat_discord_category") || null;

  await Category.create({
    guildId: interaction.guild.id,
    emoji,
    name,
    description,
    discordCategoryId,
  });

  const embed = new EmbedBuilder()
    .setTitle("✅ Categoria criada!")
    .setDescription(`**${emoji} ${name}** foi criada com sucesso.`)
    .setColor("#57F287");

  await interaction.reply({ embeds: [embed], ephemeral: true });
}

async function showManageCategories(interaction) {
  const categories = await Category.find({ guildId: interaction.guild.id });

  const embed = new EmbedBuilder()
    .setTitle("📂 Gerenciar Categorias")
    .setColor("#5865F2");

  if (categories.length === 0) {
    embed.setDescription("Nenhuma categoria criada ainda. Use o botão abaixo para criar uma.");
  } else {
    embed.setDescription(
      categories
        .map((c, i) => `**${i + 1}.** ${c.emoji} **${c.name}**\n> ${c.description}`)
        .join("\n\n")
    );
  }

  const { ActionRowBuilder: ARB, ButtonBuilder, ButtonStyle } = require("discord.js");

  const rows = [
    new ARB().addComponents(
      new ButtonBuilder()
        .setCustomId("admin_create_category")
        .setLabel("Criar Categoria")
        .setEmoji("➕")
        .setStyle(ButtonStyle.Success)
    ),
  ];

  if (categories.length > 0) {
    const editSelect = new StringSelectMenuBuilder()
      .setCustomId("admin_select_edit_category")
      .setPlaceholder("Selecionar categoria para editar...")
      .addOptions(
        categories.map((c) =>
          new StringSelectMenuOptionBuilder()
            .setLabel(`${c.name}`)
            .setValue(c._id.toString())
            .setEmoji(c.emoji || "🎫")
        )
      );

    const deleteSelect = new StringSelectMenuBuilder()
      .setCustomId("admin_select_delete_category")
      .setPlaceholder("Selecionar categoria para excluir...")
      .addOptions(
        categories.map((c) =>
          new StringSelectMenuOptionBuilder()
            .setLabel(`${c.name}`)
            .setValue(c._id.toString())
            .setEmoji(c.emoji || "🎫")
        )
      );

    rows.push(new ARB().addComponents(editSelect));
    rows.push(new ARB().addComponents(deleteSelect));
  }

  await interaction.reply({ embeds: [embed], components: rows, ephemeral: true });
}

async function showEditCategoryModal(interaction, categoryId) {
  const cat = await Category.findById(categoryId);
  if (!cat) return interaction.reply({ content: "❌ Categoria não encontrada.", ephemeral: true });

  const modal = new ModalBuilder()
    .setCustomId(`modal_edit_category_${categoryId}`)
    .setTitle("✏️ Editar Categoria");

  modal.addComponents(
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("cat_emoji")
        .setLabel("Emoji")
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMaxLength(10)
        .setValue(cat.emoji)
    ),
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("cat_name")
        .setLabel("Nome")
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMaxLength(50)
        .setValue(cat.name)
    ),
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("cat_description")
        .setLabel("Descrição")
        .setStyle(TextInputStyle.Paragraph)
        .setRequired(false)
        .setMaxLength(200)
        .setValue(cat.description)
    ),
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("cat_discord_category")
        .setLabel("ID da categoria do Discord (opcional)")
        .setStyle(TextInputStyle.Short)
        .setRequired(false)
        .setMaxLength(30)
        .setValue(cat.discordCategoryId || "")
    )
  );

  await interaction.showModal(modal);
}

async function handleEditCategorySubmit(interaction, categoryId) {
  const emoji = interaction.fields.getTextInputValue("cat_emoji");
  const name = interaction.fields.getTextInputValue("cat_name");
  const description = interaction.fields.getTextInputValue("cat_description") || "Sem descrição.";
  const discordCategoryId = interaction.fields.getTextInputValue("cat_discord_category") || null;

  await Category.findByIdAndUpdate(categoryId, { emoji, name, description, discordCategoryId });

  const embed = new EmbedBuilder()
    .setTitle("✅ Categoria atualizada!")
    .setDescription(`**${emoji} ${name}** foi atualizada com sucesso.`)
    .setColor("#57F287");

  await interaction.reply({ embeds: [embed], ephemeral: true });
}

module.exports = {
  showCreateCategoryModal,
  handleCreateCategorySubmit,
  showManageCategories,
  showEditCategoryModal,
  handleEditCategorySubmit,
};
