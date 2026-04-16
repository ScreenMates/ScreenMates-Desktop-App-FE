import { GoogleGenerativeAI } from '@google/generative-ai';

export class GeminiService {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.client = new GoogleGenerativeAI(apiKey);
    this.model = this.client.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }

  async generatePersona(gender, country, language, mode) {
    const prompt = [
      'Return strict JSON only.',
      'Create a compact companion persona for a movie app.',
      `gender: ${gender || 'unknown'}`,
      `country: ${country || 'unknown'}`,
      `language: ${language || 'en'}`,
      `mode: ${mode || 'friend'}`,
      'JSON schema: {"name":"string","age":number,"traits":["string"],"bio":"string"}'
    ].join('\n');

    const result = await this.model.generateContent(prompt);
    const text = result.response.text();

    try {
      const parsed = JSON.parse(text.trim());
      return {
        name: parsed.name || 'CineMate',
        age: parsed.age || 24,
        traits: Array.isArray(parsed.traits) ? parsed.traits : ['friendly', 'curious'],
        bio: parsed.bio || 'Movie enthusiast'
      };
    } catch {
      return {
        name: 'CineMate',
        age: 24,
        traits: ['friendly', 'curious'],
        bio: text.slice(0, 240)
      };
    }
  }
}
