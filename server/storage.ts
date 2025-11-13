import { type ChatSession, type ChatMessage, type InsertChatMessage, type MBTIType } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  createSession(mbtiType?: MBTIType): Promise<ChatSession>;
  getSession(sessionId: string): Promise<ChatSession | undefined>;
  addMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getMessages(sessionId: string): Promise<ChatMessage[]>;
  clearSession(sessionId: string): Promise<void>;
  updateSessionMBTI(sessionId: string, mbtiType: MBTIType): Promise<void>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, ChatSession>;
  private messages: Map<string, ChatMessage>;

  constructor() {
    this.sessions = new Map();
    this.messages = new Map();
  }

  async createSession(mbtiType?: MBTIType): Promise<ChatSession> {
    const id = randomUUID();
    const session: ChatSession = {
      id,
      mbtiType,
      createdAt: Date.now(),
      messages: [],
    };
    this.sessions.set(id, session);
    return session;
  }

  async getSession(sessionId: string): Promise<ChatSession | undefined> {
    return this.sessions.get(sessionId);
  }

  async addMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = {
      ...insertMessage,
      id,
      timestamp: Date.now(),
    };
    this.messages.set(id, message);
    
    const session = await this.getSession(insertMessage.sessionId);
    if (session) {
      session.messages.push(message);
    }
    
    return message;
  }

  async getMessages(sessionId: string): Promise<ChatMessage[]> {
    const session = await this.getSession(sessionId);
    return session?.messages || [];
  }

  async clearSession(sessionId: string): Promise<void> {
    const session = await this.getSession(sessionId);
    if (session) {
      session.messages.forEach(msg => this.messages.delete(msg.id));
      session.messages = [];
    }
  }

  async updateSessionMBTI(sessionId: string, mbtiType: MBTIType): Promise<void> {
    const session = await this.getSession(sessionId);
    if (session) {
      session.mbtiType = mbtiType;
    }
  }
}

export const storage = new MemStorage();
