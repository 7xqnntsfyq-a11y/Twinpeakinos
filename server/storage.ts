import { 
  type ChatSession, 
  type ChatMessage, 
  type InsertChatMessage, 
  type MBTIType,
  type User,
  type UpsertUser,
  chatSessions, 
  chatMessages,
  users
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  createSession(mbtiType?: MBTIType, userId?: string): Promise<ChatSession>;
  getSession(sessionId: string): Promise<ChatSession | undefined>;
  getUserSessions(userId: string): Promise<ChatSession[]>;
  addMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getMessages(sessionId: string): Promise<ChatMessage[]>;
  clearSession(sessionId: string): Promise<void>;
  updateSessionMBTI(sessionId: string, mbtiType: MBTIType): Promise<void>;
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
}

export class DatabaseStorage implements IStorage {
  async createSession(mbtiType?: MBTIType, userId?: string): Promise<ChatSession> {
    const [session] = await db
      .insert(chatSessions)
      .values({ 
        mbtiType: mbtiType || null,
        userId: userId || null
      })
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

  async getUserSessions(userId: string): Promise<ChatSession[]> {
    const sessions = await db
      .select()
      .from(chatSessions)
      .where(eq(chatSessions.userId, userId))
      .orderBy(desc(chatSessions.createdAt));
    
    return sessions.map(session => ({
      ...session,
      messages: [],
    }));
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

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, id));
    
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    
    return user;
  }
}

export const storage = new DatabaseStorage();
