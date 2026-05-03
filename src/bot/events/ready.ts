import { Events, Client } from 'discord.js';
import logger from '../../utils/logger';

export default {
  name: Events.ClientReady,
  once: true,
  execute(client: Client) {
    logger.info(`Bot conectado como ${client.user?.tag}`);
  },
};
