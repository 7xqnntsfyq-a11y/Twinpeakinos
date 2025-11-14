import { z } from "zod";
import { pgTable, varchar, text, bigint, pgEnum } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";

// User table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  username: varchar("username", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }),
  profilePicUrl: text("profile_pic_url"),
  createdAt: bigint("created_at", { mode: "number" }).$defaultFn(() => Date.now()),
  updatedAt: bigint("updated_at", { mode: "number" }).$defaultFn(() => Date.now()),
});

export const mbtiTypes = [
  "INTJ", "INTP", "ENTJ", "ENTP",
  "INFJ", "INFP", "ENFJ", "ENFP",
  "ISTJ", "ISFJ", "ESTJ", "ESFJ",
  "ISTP", "ISFP", "ESTP", "ESFP"
] as const;

export type MBTIType = typeof mbtiTypes[number];

export const messageRoleEnum = pgEnum("message_role", ["user", "assistant"]);

export const chatSessions = pgTable("chat_sessions", {
  id: varchar("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  mbtiType: varchar("mbti_type", { length: 4 }),
  createdAt: bigint("created_at", { mode: "number" }).$defaultFn(() => Date.now()),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  sessionId: varchar("session_id").notNull().references(() => chatSessions.id, { onDelete: "cascade" }),
  role: messageRoleEnum("role").notNull(),
  content: text("content").notNull(),
  timestamp: bigint("timestamp", { mode: "number" }).$defaultFn(() => Date.now()),
});

export const chatSessionsRelations = relations(chatSessions, ({ many }) => ({
  messages: many(chatMessages),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  session: one(chatSessions, {
    fields: [chatMessages.sessionId],
    references: [chatSessions.id],
  }),
}));

export type ChatSession = typeof chatSessions.$inferSelect & {
  messages?: ChatMessage[];
};
export type InsertChatSession = typeof chatSessions.$inferInsert;

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = typeof chatMessages.$inferInsert;

export const insertChatSessionSchema = createInsertSchema(chatSessions).omit({
  id: true,
  createdAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  timestamp: true,
});

export const messageRoleSchema = z.enum(["user", "assistant"]);
export type MessageRole = z.infer<typeof messageRoleSchema>;

export const sendMessageSchema = z.object({
  sessionId: z.string().optional(),
  message: z.string().min(1, "Message cannot be empty"),
  mbtiType: z.enum(mbtiTypes).optional(),
});

export type SendMessageRequest = z.infer<typeof sendMessageSchema>;

// User types for Replit Auth
export type User = typeof users.$inferSelect;
export const insertUserSchema = createInsertSchema(users).omit({
  createdAt: true,
  updatedAt: true,
});
export type UpsertUser = z.infer<typeof insertUserSchema>;
