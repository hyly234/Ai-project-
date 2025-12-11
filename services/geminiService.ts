import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { ModelType } from "../types";

// Initialize the API client
// Note: In a real environment, ensure process.env.API_KEY is set.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export class GeminiService {
  private chatSession: Chat | null = null;
  private model: string;

  constructor(model: string = ModelType.BASIC) {
    this.model = model;
    this.initChat();
  }

  private initChat() {
    this.chatSession = ai.chats.create({
      model: this.model,
      config: {
        systemInstruction: "You are Hunuman AI, a helpful, wise, and powerful assistant. You answer with clarity and kindness. You are named after the Hindu deity Hanuman, representing strength and devotion.",
      },
    });
  }

  public async sendMessageStream(
    message: string, 
    onChunk: (text: string) => void
  ): Promise<void> {
    if (!this.chatSession) {
      this.initChat();
    }

    if (!this.chatSession) {
        throw new Error("Failed to initialize chat session");
    }

    try {
      const result = await this.chatSession.sendMessageStream({ message });
      
      for await (const chunk of result) {
        const c = chunk as GenerateContentResponse;
        if (c.text) {
          onChunk(c.text);
        }
      }
    } catch (error) {
      console.error("Error sending message:", error);
      throw error;
    }
  }

  public resetChat() {
    this.initChat();
  }
}