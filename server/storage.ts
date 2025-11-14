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
  createSession(mbtiType?: MBTIType): Promise<ChatSession>;
  getSession(sessionId: string): Promise<ChatSession | undefined>;
  addMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getMessages(sessionId: string): Promise<ChatMessage[]>;
  clearSession(sessionId: string): Promise<void>;
  updateSessionMBTI(sessionId: string, mbtiType: MBTIType): Promise<void>;
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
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

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, id));
    
    return user;
  }

  async upsertUser(user: UpsertUser): Promise<User> {
    const [upsertedUser] = await db
      .insert(users)
      .values({
        ...user,
        updatedAt: Date.now(),
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...user,
          updatedAt: Date.now(),
        },
      })
      .returning();
    
    return upsertedUser;
  }
}

export const storage = new DatabaseStorage();
