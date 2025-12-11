export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  isError?: boolean;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // Simulating security
  avatar?: string;
}

export enum ModelType {
  BASIC = 'gemini-2.5-flash',
  ADVANCED = 'gemini-3-pro-preview',
}