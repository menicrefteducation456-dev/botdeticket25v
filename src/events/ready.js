module.exports = {
  name: "ready",
  once: true,
  async execute(client) {
    console.log(`✅ Bot online como ${client.user.tag}`);
    client.user.setPresence({
      activities: [{ name: "🎫 Sistema de Tickets", type: 3 }],
      status: "online",
    });
  },
};
