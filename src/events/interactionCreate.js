const { InteractionType, ComponentType } = require("discord.js");
const Category = require("../models/Category");
const { createTicket, isAdmin } = require("../utils/ticketUtils");
const {
  handleSendPanel,
  handleEditPanel,
  handleManageCategories,
  handleConfigStaff,
  handleConfigLogs,
} = require("../interactions/buttons/adminButtons");
const {
  handleTicketClose,
  handleTicketReopen,
  handleTicketDelete,
  handleTicketClaim,
  handleTicketAddMember,
  handleTicketAddMemberSubmit,
  handleTicketRemoveMember,
  handleTicketRemoveMemberSubmit,
} = require("../interactions/buttons/ticketButtons");
const { handleEditPanelSubmit } = require("../interactions/modals/editPanel");
const {
  showCreateCategoryModal,
  handleCreateCategorySubmit,
  showEditCategoryModal,
  handleEditCategorySubmit,
} = require("../interactions/modals/categoryModals");
const { handleStaffConfigSubmit } = require("../interactions/modals/staffConfig");
const { handleLogsConfigSubmit } = require("../interactions/modals/logsConfig");

module.exports = {
  name: "interactionCreate",
  async execute(interaction, client) {
    try {
      // ── Slash Commands ──────────────────────────────────────────────────────
      if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);
        if (!command) return;
        await command.execute(interaction, client);
        return;
      }

      // ── Buttons ─────────────────────────────────────────────────────────────
      if (interaction.isButton()) {
        const id = interaction.customId;

        // Admin Panel Buttons
        if (id === "admin_send_panel") return handleSendPanel(interaction);
        if (id === "admin_edit_panel") return handleEditPanel(interaction);
        if (id === "admin_manage_categories") return handleManageCategories(interaction);
        if (id === "admin_config_staff") return handleConfigStaff(interaction);
        if (id === "admin_config_logs") return handleConfigLogs(interaction);
        if (id === "admin_create_category") return showCreateCategoryModal(interaction);

        // Ticket Buttons
        if (id === "ticket_close") return handleTicketClose(interaction);
        if (id === "ticket_reopen") return handleTicketReopen(interaction);
        if (id === "ticket_delete") return handleTicketDelete(interaction);
        if (id === "ticket_claim") return handleTicketClaim(interaction);
        if (id === "ticket_add_member") return handleTicketAddMember(interaction);
        if (id === "ticket_remove_member") return handleTicketRemoveMember(interaction);
        return;
      }

      // ── Select Menus ─────────────────────────────────────────────────────────
      if (interaction.isStringSelectMenu()) {
        const id = interaction.customId;

        // Open ticket from panel
        if (id === "ticket_open_select") {
          const categoryId = interaction.values[0];
          const cat = await Category.findById(categoryId);
          if (!cat) return interaction.reply({ content: "❌ Categoria não encontrada.", ephemeral: true });

          await interaction.deferReply({ ephemeral: true });

          const existing = require("../models/Ticket");
          const openTicket = await existing.findOne({
            guildId: interaction.guild.id,
            ownerId: interaction.user.id,
            status: "open",
          });

          if (openTicket) {
            return interaction.editReply({
              content: `❌ Você já tem um ticket aberto: <#${openTicket.channelId}>`,
            });
          }

          const channel = await createTicket(interaction.guild, interaction.user, cat);
          if (!channel) {
            return interaction.editReply({ content: "❌ Erro ao criar o ticket. Tente novamente." });
          }

          return interaction.editReply({ content: `✅ Seu ticket foi criado: <#${channel.id}>` });
        }

        // Edit category select
        if (id === "admin_select_edit_category") {
          const categoryId = interaction.values[0];
          return showEditCategoryModal(interaction, categoryId);
        }

        // Delete category select
        if (id === "admin_select_delete_category") {
          const categoryId = interaction.values[0];
          await Category.findByIdAndDelete(categoryId);
          return interaction.reply({ content: "✅ Categoria excluída com sucesso!", ephemeral: true });
        }

        return;
      }

      // ── Modals ────────────────────────────────────────────────────────────────
      if (interaction.type === InteractionType.ModalSubmit) {
        const id = interaction.customId;

        if (id === "modal_edit_panel") return handleEditPanelSubmit(interaction);
        if (id === "modal_create_category") return handleCreateCategorySubmit(interaction);
        if (id === "modal_config_staff") return handleStaffConfigSubmit(interaction);
        if (id === "modal_config_logs") return handleLogsConfigSubmit(interaction);
        if (id === "modal_ticket_add_member") return handleTicketAddMemberSubmit(interaction);
        if (id === "modal_ticket_remove_member") return handleTicketRemoveMemberSubmit(interaction);

        // Edit category modal (dynamic ID: modal_edit_category_<id>)
        if (id.startsWith("modal_edit_category_")) {
          const categoryId = id.replace("modal_edit_category_", "");
          return handleEditCategorySubmit(interaction, categoryId);
        }

        return;
      }
    } catch (err) {
      console.error(`[Interaction Error] ${err.message}`, err);
      const msg = { content: "❌ Ocorreu um erro ao processar sua interação.", ephemeral: true };
      try {
        if (interaction.replied || interaction.deferred) {
          await interaction.followUp(msg);
        } else {
          await interaction.reply(msg);
        }
      } catch {}
    }
  },
};
