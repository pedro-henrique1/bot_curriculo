import { SlashCommandBuilder, ChatInputCommandInteraction } from 'discord.js';
import logger from '../../utils/logger';
import aiService from '../../services/aiService';
import resumeService from '../../services/resumeService';
import * as fs from 'fs';

export default {
  data: new SlashCommandBuilder()
    .setName('ajustar')
    .setDescription('Ajusta seu currículo de acordo com uma vaga usando IA.')
    .addAttachmentOption(option =>
      option.setName('curriculo')
        .setDescription('Seu currículo em formato PDF.')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('vaga')
        .setDescription('A descrição da vaga de emprego (cole o texto aqui).')
        .setRequired(true)
    ),

  async execute(interaction: ChatInputCommandInteraction) {
    await interaction.deferReply();

    try {
      const curriculoAttachment = interaction.options.getAttachment('curriculo', true);
      const vagaDescription = interaction.options.getString('vaga', true);

      if (curriculoAttachment.contentType !== 'application/pdf' && !curriculoAttachment.name.endsWith('.pdf')) {
        return interaction.editReply('Por favor, envie o currículo em formato PDF.');
      }

      logger.info(`Iniciando processo de ajuste para o usuário: ${interaction.user.tag}`);

      const resumeText = await resumeService.extractTextFromPDFUrl(curriculoAttachment.url);
      if (!resumeText || resumeText.trim().length === 0) {
        return interaction.editReply('Não foi possível ler o texto do PDF enviado. Ele é um PDF escaneado ou protegido?');
      }

      const adjustedMarkdown = await aiService.adjustResume(resumeText, vagaDescription);
      const finalPdfPath = await resumeService.generatePDFFromMarkdown(adjustedMarkdown, interaction.user.id);

      await interaction.editReply({
        content: `Pronto, <@${interaction.user.id}>! Aqui está o seu currículo ajustado para a vaga solicitada.`,
        files: [finalPdfPath]
      });

      setTimeout(() => {
        if (fs.existsSync(finalPdfPath)) {
          fs.unlinkSync(finalPdfPath);
        }
      }, 10000);

    } catch (error: any) {
      logger.error('Erro na execução do comando ajustar:', error.message);
      await interaction.editReply('Ocorreu um erro ao tentar ajustar seu currículo. Tente novamente mais tarde.');
    }
  },
};
