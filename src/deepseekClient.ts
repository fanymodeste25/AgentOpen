import axios, { AxiosInstance } from 'axios';

export interface DeepSeekMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface DeepSeekConfig {
  apiKey: string;
  apiEndpoint: string;
  model: string;
  maxTokens?: number;
  temperature?: number;
}

export interface DeepSeekResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: DeepSeekMessage;
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class DeepSeekClient {
  private client: AxiosInstance;
  private config: DeepSeekConfig;

  constructor(config: DeepSeekConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: config.apiEndpoint,
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 60000 // 60 seconds timeout
    });
  }

  async chat(messages: DeepSeekMessage[]): Promise<string> {
    try {
      const response = await this.client.post<DeepSeekResponse>('/chat/completions', {
        model: this.config.model,
        messages: messages,
        max_tokens: this.config.maxTokens || 2048,
        temperature: this.config.temperature || 1.0,
        stream: false
      });

      if (response.data.choices && response.data.choices.length > 0) {
        return response.data.choices[0].message.content;
      }

      throw new Error('No response from DeepSeek API');
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.error?.message || error.message;
        throw new Error(`DeepSeek API Error: ${message}`);
      }
      throw error;
    }
  }

  async streamChat(
    messages: DeepSeekMessage[],
    onChunk: (chunk: string) => void
  ): Promise<void> {
    try {
      const response = await this.client.post('/chat/completions', {
        model: this.config.model,
        messages: messages,
        max_tokens: this.config.maxTokens || 2048,
        temperature: this.config.temperature || 1.0,
        stream: true
      }, {
        responseType: 'stream'
      });

      return new Promise((resolve, reject) => {
        response.data.on('data', (chunk: Buffer) => {
          const lines = chunk.toString().split('\n').filter(line => line.trim() !== '');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') {
                resolve();
                return;
              }
              try {
                const parsed = JSON.parse(data);
                const content = parsed.choices?.[0]?.delta?.content;
                if (content) {
                  onChunk(content);
                }
              } catch (e) {
                // Skip invalid JSON
              }
            }
          }
        });

        response.data.on('error', (error: Error) => {
          reject(error);
        });

        response.data.on('end', () => {
          resolve();
        });
      });
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.error?.message || error.message;
        throw new Error(`DeepSeek API Error: ${message}`);
      }
      throw error;
    }
  }
}
