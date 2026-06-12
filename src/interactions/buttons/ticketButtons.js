const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require("discord.js");
const Ticket = require("../../models/Ticket");
const { isStaff, closeTicket } = require("../../utils/ticketUtils");
const { sendLog } = require("../../utils/logger");

async function handleTicketClose(interaction) {
  const ticket = await Ticket.findOne({ channelId: interaction.channel.id });
  if (!ticket) return interaction.reply({ content: "❌ Canal não é um ticket.", ephemeral: true });

  if (ticket.status === "closed") {
    return interaction.reply({ content: "❌ Ticket já está fechado.", ephemeral: true });
  }

  const staff = await isStaff(interaction.member, interaction.guild.id);
  if (!staff && ticket.ownerId !== interaction.user.id) {
    return interaction.reply({ content: "❌ Você não tem permissão para fechar este ticket.", ephemeral: true });
  }

  await interaction.deferReply({ ephemeral: true });
  await closeTicket(interaction.channel, ticket, interaction.user, interaction.guild);
  await interaction.editReply({ content: "🔒 Ticket fechado com sucesso!" });
}

async function handleTicketReopen(interaction) {
  const ticket = await Ticket.findOne({ channelId: interaction.channel.id });
  if (!ticket || ticket.status !== "closed") {
    return interaction.reply({ content: "❌ Este ticket não está fechado.", ephemeral: true });
  }

  const staff = await isStaff(interaction.member, interaction.guild.id);
  if (!staff) return interaction.reply({ content: "❌ Apenas staff pode reabrir tickets.", ephemeral: true });

  const { PermissionFlagsBits } = require("discord.js");
  await interaction.channel.permissionOverwrites.edit(ticket.ownerId, {
    ViewChannel: true,
    SendMessages: true,
    ReadMessageHistory: true,
  });

  ticket.status = "open";
  ticket.closedAt = null;
  await ticket.save();

  const embed = new EmbedBuilder()
    .setTitle("🔓 Ticket Reaberto")
    .setDescription(`Ticket reaberto por <@${interaction.user.id}>.`)
    .setColor("#57F287")
    .setTimestamp();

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

  await interaction.reply({ embeds: [embed], components: [row] });
  await sendLog(interaction.guild, "reopen", { ticket, user: interaction.user });
}

async function handleTicketDelete(interaction) {
  const ticket = await Ticket.findOne({ channelId: interaction.channel.id });
  if (!ticket) return interaction.reply({ content: "❌ Canal não é um ticket.", ephemeral: true });

  const staff = await isStaff(interaction.member, interaction.guild.id);
  if (!staff) return interaction.reply({ content: "❌ Apenas staff pode excluir tickets.", ephemeral: true });

  await interaction.reply({ content: "🗑️ Excluindo ticket em 3 segundos...", ephemeral: false });
  await sendLog(interaction.guild, "delete", { ticket, user: interaction.user });

  setTimeout(async () => {
    try {
      await interaction.channel.delete("Ticket excluído pela staff");
    } catch {}
  }, 3000);

  await Ticket.findByIdAndDelete(ticket._id);
}

async function handleTicketClaim(interaction) {
  const ticket = await Ticket.findOne({ channelId: interaction.channel.id });
  if (!ticket || ticket.status !== "open") {
    return interaction.reply({ content: "❌ Ticket inválido ou fechado.", ephemeral: true });
  }

  const staff = await isStaff(interaction.member, interaction.guild.id);
  if (!staff) return interaction.reply({ content: "❌ Apenas staff pode assumir tickets.", ephemeral: true });

  ticket.claimedBy = interaction.user.id;
  await ticket.save();

  const embed = new EmbedBuilder()
    .setTitle("✋ Ticket Assumido")
    .setDescription(`Este ticket foi assumido por <@${interaction.user.id}>.`)
    .setColor("#00B0F4")
    .setTimestamp();

  await interaction.reply({ embeds: [embed] });
  await sendLog(interaction.guild, "claim", { ticket, user: interaction.user });
}

async function handleTicketAddMember(interaction) {
  const ticket = await Ticket.findOne({ channelId: interaction.channel.id });
  if (!ticket) return interaction.reply({ content: "❌ Canal não é um ticket.", ephemeral: true });

  const staff = await isStaff(interaction.member, interaction.guild.id);
  if (!staff) return interaction.reply({ content: "❌ Apenas staff pode adicionar membros.", ephemeral: true });

  const modal = new ModalBuilder()
    .setCustomId("modal_ticket_add_member")
    .setTitle("➕ Adicionar Membro");

  modal.addComponents(
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("member_id")
        .setLabel("ID do usuário para adicionar")
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMaxLength(30)
        .setPlaceholder("Ex: 1234567890123456789")
    )
  );

  await interaction.showModal(modal);
}

async function handleTicketAddMemberSubmit(interaction) {
  const memberId = interaction.fields.getTextInputValue("member_id");
  const member = await interaction.guild.members.fetch(memberId).catch(() => null);

  if (!member) return interaction.reply({ content: "❌ Usuário não encontrado.", ephemeral: true });

  const ticket = await Ticket.findOne({ channelId: interaction.channel.id });
  if (!ticket) return interaction.reply({ content: "❌ Canal não é um ticket.", ephemeral: true });

  const { PermissionFlagsBits } = require("discord.js");
  await interaction.channel.permissionOverwrites.edit(member.id, {
    ViewChannel: true,
    SendMessages: true,
    ReadMessageHistory: true,
    AttachFiles: true,
  });

  if (!ticket.members.includes(member.id)) {
    ticket.members.push(member.id);
    await ticket.save();
  }

  await interaction.reply({ content: `✅ <@${member.id}> adicionado ao ticket!` });
  await sendLog(interaction.guild, "add", { ticket, user: interaction.user, target: member.user });
}

async function handleTicketRemoveMember(interaction) {
  const ticket = await Ticket.findOne({ channelId: interaction.channel.id });
  if (!ticket) return interaction.reply({ content: "❌ Canal não é um ticket.", ephemeral: true });

  const staff = await isStaff(interaction.member, interaction.guild.id);
  if (!staff) return interaction.reply({ content: "❌ Apenas staff pode remover membros.", ephemeral: true });

  const modal = new ModalBuilder()
    .setCustomId("modal_ticket_remove_member")
    .setTitle("➖ Remover Membro");

  modal.addComponents(
    new ActionRowBuilder().addComponents(
      new TextInputBuilder()
        .setCustomId("member_id")
        .setLabel("ID do usuário para remover")
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMaxLength(30)
        .setPlaceholder("Ex: 1234567890123456789")
    )
  );

  await interaction.showModal(modal);
}

async function handleTicketRemoveMemberSubmit(interaction) {
  const memberId = interaction.fields.getTextInputValue("member_id");
  const member = await interaction.guild.members.fetch(memberId).catch(() => null);

  if (!member) return interaction.reply({ content: "❌ Usuário não encontrado.", ephemeral: true });

  const ticket = await Ticket.findOne({ channelId: interaction.channel.id });
  if (!ticket) return interaction.reply({ content: "❌ Canal não é um ticket.", ephemeral: true });

  if (member.id === ticket.ownerId) {
    return interaction.reply({ content: "❌ Não é possível remover o dono do ticket.", ephemeral: true });
  }

  const { PermissionFlagsBits } = require("discord.js");
  await interaction.channel.permissionOverwrites.delete(member.id);

  ticket.members = ticket.members.filter((id) => id !== member.id);
  await ticket.save();

  await interaction.reply({ content: `✅ <@${member.id}> removido do ticket!` });
  await sendLog(interaction.guild, "remove", { ticket, user: interaction.user, target: member.user });
}

module.exports = {
  handleTicketClose,
  handleTicketReopen,
  handleTicketDelete,
  handleTicketClaim,
  handleTicketAddMember,
  handleTicketAddMemberSubmit,
  handleTicketRemoveMember,
  handleTicketRemoveMemberSubmit,
};
