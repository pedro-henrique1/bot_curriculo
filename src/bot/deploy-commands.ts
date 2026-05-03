import * as dotenv from 'dotenv';
dotenv.config();

import { REST, Routes } from 'discord.js';
import * as fs from 'fs';
import * as path from 'path';
import logger from '../utils/logger';

const commands: any[] = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.ts') || file.endsWith('.js'));

for (const file of commandFiles) {
  const commandModule = require(path.join(commandsPath, file));
  const command = commandModule.default || commandModule;
  commands.push(command.data.toJSON());
}

const token = process.env.DISCORD_TOKEN;
if (!token) {
  logger.error('DISCORD_TOKEN não encontrado no .env');
  process.exit(1);
}

const rest = new REST({ version: '10' }).setToken(token);

(async () => {
  try {
    logger.info(`Iniciando o registro de ${commands.length} slash commands globais...`);

    const base64 = token.split('.')[0];
    const decoded = Buffer.from(base64, 'base64').toString('utf8');
    const clientId = decoded; 

    const data: any = await rest.put(
      Routes.applicationCommands(clientId),
      { body: commands },
    );

    logger.info(`Sucesso! ${data.length} comandos registrados.`);
  } catch (error) {
    logger.error('Erro ao registrar os comandos:', error);
  }
})();
