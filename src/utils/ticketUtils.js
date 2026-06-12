const {
  PermissionFlagsBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");
const Ticket = require("../models/Ticket");
const GuildConfig = require("../models/GuildConfig");
const Category = require("../models/Category");
const { sendLog } = require("./logger");
const { sendTranscript } = require("./transcript");

async function createTicket(guild, user, categoryDoc) {
  const cfg = await GuildConfig.findOne({ guildId: guild.id });
  if (!cfg) return null;

  cfg.ticketCount += 1;
  await cfg.save();
  const num = cfg.ticketCount;

  const discordCategory = categoryDoc.discordCategoryId
    ? guild.channels.cache.get(categoryDoc.discordCategoryId) || null
    : null;

  const overwrites = [
    {
      id: guild.id,
      deny: [PermissionFlagsBits.ViewChannel],
    },
    {
      id: user.id,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.EmbedLinks,
        PermissionFlagsBits.ReadMessageHistory,
      ],
    },
  ];

  if (cfg.staffRoleId) {
    overwrites.push({
      id: cfg.staffRoleId,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.EmbedLinks,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.ManageMessages,
      ],
    });
  }

  if (cfg.adminRoleId && cfg.adminRoleId !== cfg.staffRoleId) {
    overwrites.push({
      id: cfg.adminRoleId,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.EmbedLinks,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.ManageMessages,
        PermissionFlagsBits.ManageChannels,
      ],
    });
  }

  const ticketChannel = await guild.channels.create({
    name: `ticket-${num.toString().padStart(4, "0")}`,
    parent: discordCategory,
    permissionOverwrites: overwrites,
    reason: `Ticket aberto por ${user.tag}`,
  });

  const ticket = await Ticket.create({
    guildId: guild.id,
    channelId: ticketChannel.id,
    number: num,
    ownerId: user.id,
    categoryId: categoryDoc._id.toString(),
    categoryName: categoryDoc.name,
  });

  const embed = new EmbedBuilder()
    .setTitle(`${categoryDoc.emoji} ${categoryDoc.name} — Ticket #${num}`)
    .setDescription(
      `Olá <@${user.id}>, obrigado por abrir um ticket!\n\n` +
        `📂 **Categoria:** ${categoryDoc.name}\n` +
        `📝 **Descrição:** ${categoryDoc.description}\n\n` +
        `Nossa equipe irá atendê-lo em breve. Por favor, descreva sua situação.`
    )
    .setColor("#5865F2")
    .setTimestamp()
    .setFooter({ text: `Ticket #${num}` });

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("ticket_close")
      .setLabel("Fechar")
      .setEmoji("🔒")
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId("ticket_claim")
      .setLabel("Assumir")
      .setEmoji("✋")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId("ticket_add_member")
      .setLabel("Adicionar")
      .setEmoji("➕")
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId("ticket_remove_member")
      .setLabel("Remover")
      .setEmoji("➖")
      .setStyle(ButtonStyle.Secondary)
  );

  const panelMsg = await ticketChannel.send({
    content: `<@${user.id}>${cfg.staffRoleId ? ` | <@&${cfg.staffRoleId}>` : ""}`,
    embeds: [embed],
    components: [row],
  });

  ticket.panelMessageId = panelMsg.id;
  await ticket.save();

  await sendLog(guild, "open", { ticket, user });
  return ticketChannel;
}

async function closeTicket(channel, ticket, user, guild) {
  await sendTranscript(guild, ticket, channel);

  const cfg = await GuildConfig.findOne({ guildId: guild.id });
  const overwrites = [
    { id: guild.id, deny: [PermissionFlagsBits.ViewChannel] },
    { id: ticket.ownerId, deny: [PermissionFlagsBits.ViewChannel] },
  ];

  if (cfg?.staffRoleId) {
    overwrites.push({
      id: cfg.staffRoleId,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
      ],
    });
  }

  await channel.permissionOverwrites.set(overwrites);

  ticket.status = "closed";
  ticket.closedAt = new Date();
  await ticket.save();

  const embed = new EmbedBuilder()
    .setTitle("🔒 Ticket Fechado")
    .setDescription(
      `Ticket fechado por <@${user.id}>.\n\nUse os botões abaixo para gerenciar.`
    )
    .setColor("#ED4245")
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("ticket_reopen")
      .setLabel("Reabrir")
      .setEmoji("🔓")
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId("ticket_delete")
      .setLabel("Excluir")
      .setEmoji("🗑️")
      .setStyle(ButtonStyle.Danger)
  );

  await channel.send({ embeds: [embed], components: [row] });
  await sendLog(guild, "close", { ticket, user });
}

async function isStaff(member, guildId) {
  const cfg = await GuildConfig.findOne({ guildId });
  if (!cfg) return false;
  if (member.permissions.has(PermissionFlagsBits.Administrator)) return true;
  if (cfg.staffRoleId && member.roles.cache.has(cfg.staffRoleId)) return true;
  if (cfg.adminRoleId && member.roles.cache.has(cfg.adminRoleId)) return true;
  return false;
}

async function isAdmin(member, guildId) {
  const cfg = await GuildConfig.findOne({ guildId });
  if (!cfg) return false;
  if (member.permissions.has(PermissionFlagsBits.Administrator)) return true;
  if (cfg.adminRoleId && member.roles.cache.has(cfg.adminRoleId)) return true;
  return false;
}

module.exports = { createTicket, closeTicket, isStaff, isAdmin };
