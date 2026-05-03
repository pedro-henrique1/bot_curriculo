import axios from 'axios';
const pdfParse = require('pdf-parse');
import { mdToPdf } from 'md-to-pdf';
import * as fs from 'fs';
import * as path from 'path';
import logger from '../utils/logger';

class ResumeService {
  private tempDir: string;

  constructor() {
    this.tempDir = path.join(__dirname, '../../temp');
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
  }

  /**
   * Baixa um arquivo a partir de uma URL e o extrai como texto.
   */
  async extractTextFromPDFUrl(pdfUrl: string): Promise<string> {
    logger.info(`Baixando PDF de: ${pdfUrl}`);
    try {
      const response = await axios.get(pdfUrl, { responseType: 'arraybuffer' });
      const buffer = Buffer.from(response.data);
      
      logger.info('PDF baixado, extraindo texto...');
      const data = await pdfParse(buffer);
      
      return data.text;
    } catch (error: any) {
      logger.error('Erro ao baixar ou extrair texto do PDF:', error.message);
      throw new Error('Falha ao extrair texto do currículo original.');
    }
  }

  /**
   * Converte o Markdown gerado pela IA em um arquivo PDF.
   * Retorna o caminho do arquivo gerado.
   */
  async generatePDFFromMarkdown(markdownText: string, userId: string): Promise<string> {
    try {
      logger.info('Gerando PDF a partir do Markdown gerado...');
      
      const fileName = `curriculo_ajustado_${userId}_${Date.now()}.pdf`;
      const outputPath = path.join(this.tempDir, fileName);

      await mdToPdf(
        { content: markdownText },
        { dest: outputPath }
      );

      logger.info(`PDF gerado com sucesso em: ${outputPath}`);
      return outputPath;
    } catch (error: any) {
      logger.error('Erro ao gerar PDF do Markdown:', error.message);
      throw new Error('Falha ao gerar o arquivo PDF final.');
    }
  }
}

export default new ResumeService();
