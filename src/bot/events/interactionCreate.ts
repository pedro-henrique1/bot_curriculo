import { Events, Interaction } from 'discord.js';
import logger from '../../utils/logger';

export default {
  name: Events.InteractionCreate,
  async execute(interaction: Interaction) {
    if (!interaction.isChatInputCommand()) return;

    // @ts-ignore - Commands map is custom attached to client
    const command = interaction.client.commands?.get(interaction.commandName);

    if (!command) {
      logger.error(`Nenhum comando correspondente a ${interaction.commandName} foi encontrado.`);
      return;
    }

    try {
      await command.execute(interaction);
    } catch (error) {
      logger.error(`Erro ao executar o comando ${interaction.commandName}:`, error);
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({ content: 'Houve um erro ao executar este comando!', ephemeral: true });
      } else {
        await interaction.reply({ content: 'Houve um erro ao executar este comando!', ephemeral: true });
      }
    }
  },
};
