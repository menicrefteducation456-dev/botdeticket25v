const { REST, Routes } = require("discord.js");
const fs = require("fs");
const path = require("path");
const config = require("../../config");

async function loadCommands(client) {
  const commands = [];
  const commandsPath = path.join(__dirname, "../commands");

  const walk = (dir) => {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const fullPath = path.join(dir, file);
      if (fs.statSync(fullPath).isDirectory()) {
        walk(fullPath);
      } else if (file.endsWith(".js")) {
        const command = require(fullPath);
        if (command.data && command.execute) {
          client.commands.set(command.data.name, command);
          commands.push(command.data.toJSON());
          console.log(`✅ Comando carregado: /${command.data.name}`);
        }
      }
    }
  };

  walk(commandsPath);

  const rest = new REST().setToken(config.token);

  try {
    console.log("🔄 Registrando slash commands globalmente...");
    await rest.put(Routes.applicationCommands(config.clientId), {
      body: commands,
    });
    console.log(`✅ ${commands.length} slash command(s) registrado(s)!`);
  } catch (err) {
    console.error("❌ Erro ao registrar slash commands:", err);
  }
}

module.exports = { loadCommands };
