import axios from 'axios';
import logger from '../utils/logger';

class AIService {
  private apiKey: string | undefined;
  private model: string;
  private apiUrl: string;

  constructor() {
    this.apiKey = process.env.OPENROUTER_API_KEY;
    this.model = process.env.OPENROUTER_MODEL || 'meta-llama/llama-3-8b-instruct:free';
    this.apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
  }

  async adjustResume(resumeText: string, jobDescription: string): Promise<string> {
    if (!this.apiKey) {
      throw new Error('OPENROUTER_API_KEY não configurada no .env');
    }

    try {
      logger.info('Enviando requisição para OpenRouter...');

      const prompt = `Você é um especialista em recrutamento e recursos humanos.
Sua tarefa é ajustar e otimizar um currículo existente com base em uma descrição de vaga de emprego.

Instruções:
- Realce as habilidades e experiências do currículo original que são mais relevantes para a vaga.
- Ajuste o resumo profissional e o foco para combinar com o que a vaga pede.
- Não invente experiências falsas ou habilidades que não estão no currículo original, mas você pode usar sinônimos e palavras-chave da vaga para melhorar as descrições existentes.
- Retorne OBRIGATORIAMENTE o currículo final no formato Markdown estruturado (com cabeçalhos #, listas, etc), pronto para ser convertido em PDF.
- Não inclua mensagens como "Aqui está o currículo ajustado", retorne APENAS o markdown do currículo.

Currículo Original:
"""
${resumeText}
"""

Descrição da Vaga:
"""
${jobDescription}
"""
`;

      const response = await axios.post(
        this.apiUrl,
        {
          model: this.model,
          messages: [
            { role: 'user', content: prompt }
          ],
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'HTTP-Referer': 'https://github.com/bot-curriculo',
            'X-Title': 'Discord Bot Curriculo',
            'Content-Type': 'application/json'
          }
        }
      );

      const generatedMarkdown = response.data.choices[0].message.content;
      logger.info('Resposta recebida do OpenRouter com sucesso.');
      
      return generatedMarkdown;
    } catch (error: any) {
      logger.error('Erro ao chamar OpenRouter:', error?.response?.data || error.message);
      throw new Error('Falha ao processar o currículo com IA.');
    }
  }
}

export default new AIService();
