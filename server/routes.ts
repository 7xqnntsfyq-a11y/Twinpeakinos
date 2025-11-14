import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { sendMessageSchema, type MBTIType } from "@shared/schema";
import { getSystemPrompt } from "./mbti-prompts";
import { setupAuth, isAuthenticated } from "./replitAuth";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication middleware - must be before other routes
  await setupAuth(app);

  // Auth route - Get current user (protected)
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.post("/api/chat/session", async (req: any, res) => {
    try {
      const { mbtiType } = req.body;
      const userId = req.user?.claims?.sub;
      const session = await storage.createSession(mbtiType, userId);
      res.json(session);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/chat/message", async (req: any, res) => {
    try {
      const validatedData = sendMessageSchema.parse(req.body);
      const { message, mbtiType } = validatedData;
      let { sessionId } = validatedData;
      const userId = req.user?.claims?.sub;

      if (!sessionId) {
        const session = await storage.createSession(mbtiType, userId);
        sessionId = session.id;
      }

      let session = await storage.getSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      if (mbtiType && session.mbtiType !== mbtiType) {
        await storage.updateSessionMBTI(sessionId, mbtiType);
        session = await storage.getSession(sessionId);
      }

      const userMessage = await storage.addMessage({
        sessionId,
        role: "user",
        content: message,
      });

      const messages = await storage.getMessages(sessionId);
      const systemPrompt = getSystemPrompt(session?.mbtiType as MBTIType | undefined);

      const chatMessages = [
        { role: "system" as const, content: systemPrompt },
        ...messages.map((msg) => ({
          role: msg.role as "user" | "assistant",
          content: msg.content,
        })),
      ];

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const stream = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: chatMessages,
        stream: true,
      });

      let fullResponse = "";

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ content, sessionId })}\n\n`);
        }
      }

      await storage.addMessage({
        sessionId,
        role: "assistant",
        content: fullResponse,
      });

      res.write(`data: ${JSON.stringify({ done: true, sessionId })}\n\n`);
      res.end();
    } catch (error: any) {
      console.error("Chat error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Get all sessions for authenticated user
  app.get("/api/chat/sessions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessions = await storage.getUserSessions(userId);
      res.json(sessions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/chat/history/:sessionId", async (req: any, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getSession(sessionId);
      const userId = req.user?.claims?.sub;
      
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      // If user is authenticated, verify they own the session
      if (userId && session.userId && session.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.json(session);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/chat/history/:sessionId", async (req: any, res) => {
    try {
      const { sessionId } = req.params;
      const userId = req.user?.claims?.sub;
      
      // Get session to check ownership
      const session = await storage.getSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
      
      // If user is authenticated, verify they own the session
      if (userId && session.userId && session.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      await storage.clearSession(sessionId);
      res.json({ message: "Chat history cleared" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
