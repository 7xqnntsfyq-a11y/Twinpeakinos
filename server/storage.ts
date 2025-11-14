import { 
  type ChatSession, 
  type ChatMessage, 
  type InsertChatMessage, 
  type MBTIType,
  type User,
  type UpsertUser,
  type PaymentMethod,
  type InsertPaymentMethod,
  chatSessions, 
  chatMessages,
  users,
  paymentMethods
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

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
  
  // Payment method operations
  getUserPaymentMethods(userId: string): Promise<PaymentMethod[]>;
  addPaymentMethod(paymentMethod: InsertPaymentMethod): Promise<PaymentMethod>;
  removePaymentMethod(id: string, userId: string): Promise<void>;
  setDefaultPaymentMethod(id: string, userId: string): Promise<void>;
  getDefaultPaymentMethod(userId: string): Promise<PaymentMethod | undefined>;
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

  // Payment method implementations
  async getUserPaymentMethods(userId: string): Promise<PaymentMethod[]> {
    const methods = await db
      .select()
      .from(paymentMethods)
      .where(eq(paymentMethods.userId, userId))
      .orderBy(desc(paymentMethods.isDefault), desc(paymentMethods.createdAt));
    
    return methods;
  }

  async addPaymentMethod(paymentMethod: InsertPaymentMethod): Promise<PaymentMethod> {
    // If this is the first payment method or it's being set as default, 
    // ensure all other methods are set to non-default
    if (paymentMethod.isDefault) {
      await db
        .update(paymentMethods)
        .set({ isDefault: false })
        .where(eq(paymentMethods.userId, paymentMethod.userId));
    }

    const [method] = await db
      .insert(paymentMethods)
      .values(paymentMethod)
      .returning();
    
    return method;
  }

  async removePaymentMethod(id: string, userId: string): Promise<void> {
    // Verify ownership by including userId in the where clause
    await db
      .delete(paymentMethods)
      .where(and(
        eq(paymentMethods.id, id),
        eq(paymentMethods.userId, userId)
      ));
  }

  async setDefaultPaymentMethod(id: string, userId: string): Promise<void> {
    // First, set all user's payment methods to non-default
    await db
      .update(paymentMethods)
      .set({ isDefault: false })
      .where(eq(paymentMethods.userId, userId));
    
    // Then set the specified method as default (verifying ownership)
    await db
      .update(paymentMethods)
      .set({ isDefault: true })
      .where(and(
        eq(paymentMethods.id, id),
        eq(paymentMethods.userId, userId)
      ));
  }

  async getDefaultPaymentMethod(userId: string): Promise<PaymentMethod | undefined> {
    const [method] = await db
      .select()
      .from(paymentMethods)
      .where(and(
        eq(paymentMethods.userId, userId),
        eq(paymentMethods.isDefault, true)
      ))
      .limit(1);
    
    return method;
  }
}

export const storage = new DatabaseStorage();
