const { Client, GatewayIntentBits, Partials, Collection } = require("discord.js");
const mongoose = require("mongoose");
const config = require("./config");
const { loadCommands } = require("./src/handlers/commandHandler");
const { loadEvents } = require("./src/handlers/eventHandler");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel, Partials.Message, Partials.User],
});

client.commands = new Collection();
client.config = config;

async function main() {
  console.log("🔌 Conectando ao MongoDB...");
  await mongoose.connect(config.mongoURI);
  console.log("✅ MongoDB conectado!");

  await loadCommands(client);
  await loadEvents(client);

  await client.login(config.token);
}

main().catch((err) => {
  console.error("❌ Erro ao iniciar o bot:", err);
  process.exit(1);
});
