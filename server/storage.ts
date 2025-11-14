import { type ChatSession, type ChatMessage, type InsertChatMessage, type MBTIType, chatSessions, chatMessages } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  createSession(mbtiType?: MBTIType): Promise<ChatSession>;
  getSession(sessionId: string): Promise<ChatSession | undefined>;
  addMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getMessages(sessionId: string): Promise<ChatMessage[]>;
  clearSession(sessionId: string): Promise<void>;
  updateSessionMBTI(sessionId: string, mbtiType: MBTIType): Promise<void>;
  incrementMessageCount(sessionId: string): Promise<void>;
  resetDailyMessageCount(sessionId: string): Promise<void>;
  upgradeToPremium(sessionId: string, email: string, stripeCustomerId: string, stripePaymentId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async createSession(mbtiType?: MBTIType): Promise<ChatSession> {
    const [session] = await db
      .insert(chatSessions)
      .values({ mbtiType: mbtiType || null })
      .returning();
    
    return {
      ...session,
      messages: [],
    };
  }

  async getSession(sessionId: string): Promise<ChatSession | undefined> {
    const [session] = await db
      .select()
      .from(chatSessions)
      .where(eq(chatSessions.id, sessionId));
    
    if (!session) {
      return undefined;
    }

    const messages = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.sessionId, sessionId))
      .orderBy(chatMessages.timestamp);

    return {
      ...session,
      messages,
    };
  }

  async addMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const [message] = await db
      .insert(chatMessages)
      .values(insertMessage)
      .returning();
    
    return message;
  }

  async getMessages(sessionId: string): Promise<ChatMessage[]> {
    const messages = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.sessionId, sessionId))
      .orderBy(chatMessages.timestamp);
    
    return messages;
  }

  async clearSession(sessionId: string): Promise<void> {
    await db
      .delete(chatMessages)
      .where(eq(chatMessages.sessionId, sessionId));
  }

  async updateSessionMBTI(sessionId: string, mbtiType: MBTIType): Promise<void> {
    await db
      .update(chatSessions)
      .set({ mbtiType })
      .where(eq(chatSessions.id, sessionId));
  }

  async incrementMessageCount(sessionId: string): Promise<void> {
    const [session] = await db
      .select()
      .from(chatSessions)
      .where(eq(chatSessions.id, sessionId));
    
    if (!session) return;

    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;
    const lastReset = session.lastResetDate || session.createdAt || now;
    const shouldReset = now - lastReset > oneDayMs;

    if (shouldReset) {
      await db
        .update(chatSessions)
        .set({ 
          messageCount: 1,
          lastResetDate: now
        })
        .where(eq(chatSessions.id, sessionId));
    } else {
      await db
        .update(chatSessions)
        .set({ messageCount: session.messageCount + 1 })
        .where(eq(chatSessions.id, sessionId));
    }
  }

  async resetDailyMessageCount(sessionId: string): Promise<void> {
    await db
      .update(chatSessions)
      .set({ 
        messageCount: 0,
        lastResetDate: Date.now()
      })
      .where(eq(chatSessions.id, sessionId));
  }

  async upgradeToPremium(
    sessionId: string, 
    email: string, 
    stripeCustomerId: string, 
    stripePaymentId: string
  ): Promise<void> {
    await db
      .update(chatSessions)
      .set({ 
        isPremium: true,
        email,
        stripeCustomerId,
        stripePaymentId
      })
      .where(eq(chatSessions.id, sessionId));
  }
}

export const storage = new DatabaseStorage();
