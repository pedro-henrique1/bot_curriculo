import * as dotenv from 'dotenv';
dotenv.config();

import { Client, GatewayIntentBits, Collection } from 'discord.js';
import * as fs from 'fs';
import * as path from 'path';
import logger from '../utils/logger';

// Extender o tipo Client do discord.js para incluir 'commands'
declare module 'discord.js' {
  export interface Client {
    commands: Collection<unknown, any>;
  }
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds
  ]
});

client.commands = new Collection();

// Carregar Comandos
const commandsPath = path.join(__dirname, 'commands');
if (fs.existsSync(commandsPath)) {
  const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.ts') || file.endsWith('.js'));
  for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    // require no TypeScript pode precisar de .default se exportado como ES module
    const commandModule = require(filePath);
    const command = commandModule.default || commandModule;

    if ('data' in command && 'execute' in command) {
      client.commands.set(command.data.name, command);
      logger.info(`Comando '${command.data.name}' carregado.`);
    } else {
      logger.warn(`O comando no arquivo ${filePath} está sem propriedades requeridas ('data' ou 'execute').`);
    }
  }
}

// Carregar Eventos
const eventsPath = path.join(__dirname, 'events');
if (fs.existsSync(eventsPath)) {
  const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.ts') || file.endsWith('.js'));
  for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const eventModule = require(filePath);
    const event = eventModule.default || eventModule;

    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args, client));
    } else {
      client.on(event.name, (...args) => event.execute(...args, client));
    }
    logger.info(`Evento '${event.name}' carregado.`);
  }
}

client.login(process.env.DISCORD_TOKEN).catch(error => {
  logger.error('Falha ao autenticar o bot no Discord:', error.message);
});
