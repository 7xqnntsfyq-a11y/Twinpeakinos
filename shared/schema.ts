import { z } from "zod";

export const mbtiTypes = [
  "INTJ", "INTP", "ENTJ", "ENTP",
  "INFJ", "INFP", "ENFJ", "ENFP",
  "ISTJ", "ISFJ", "ESTJ", "ESFJ",
  "ISTP", "ISFP", "ESTP", "ESFP"
] as const;

export type MBTIType = typeof mbtiTypes[number];

export const messageRoleSchema = z.enum(["user", "assistant"]);
export type MessageRole = z.infer<typeof messageRoleSchema>;

export const chatMessageSchema = z.object({
  id: z.string(),
  sessionId: z.string(),
  role: messageRoleSchema,
  content: z.string(),
  timestamp: z.number(),
});

export type ChatMessage = z.infer<typeof chatMessageSchema>;

export const insertChatMessageSchema = chatMessageSchema.omit({
  id: true,
  timestamp: true,
});

export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;

export const chatSessionSchema = z.object({
  id: z.string(),
  mbtiType: z.enum(mbtiTypes).optional(),
  createdAt: z.number(),
  messages: z.array(chatMessageSchema),
});

export type ChatSession = z.infer<typeof chatSessionSchema>;

export const sendMessageSchema = z.object({
  sessionId: z.string().optional(),
  message: z.string().min(1, "Message cannot be empty"),
  mbtiType: z.enum(mbtiTypes).optional(),
});

export type SendMessageRequest = z.infer<typeof sendMessageSchema>;
