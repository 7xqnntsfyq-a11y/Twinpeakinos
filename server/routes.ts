import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { sendMessageSchema, type MBTIType, upgradeToPremiumSchema } from "@shared/schema";
import { getSystemPrompt } from "./mbti-prompts";
import OpenAI from "openai";
import Stripe from "stripe";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-10-29.clover",
    })
  : null;

const FREE_MESSAGE_LIMIT = 10;

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/chat/session", async (req, res) => {
    try {
      const { mbtiType } = req.body;
      const session = await storage.createSession(mbtiType);
      res.json(session);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/chat/message", async (req, res) => {
    try {
      const validatedData = sendMessageSchema.parse(req.body);
      const { message, mbtiType } = validatedData;
      let { sessionId } = validatedData;

      if (!sessionId) {
        const session = await storage.createSession(mbtiType);
        sessionId = session.id;
      }

      let session = await storage.getSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      if (!session.isPremium && session.messageCount >= FREE_MESSAGE_LIMIT) {
        return res.status(403).json({ 
          message: "Free message limit reached",
          limitReached: true,
          messageCount: session.messageCount,
          limit: FREE_MESSAGE_LIMIT
        });
      }

      if (mbtiType && session.mbtiType !== mbtiType) {
        await storage.updateSessionMBTI(sessionId, mbtiType);
        session = await storage.getSession(sessionId);
        if (!session) {
          return res.status(404).json({ message: "Session not found" });
        }
      }

      if (!session.isPremium) {
        await storage.incrementMessageCount(sessionId);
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

  app.get("/api/chat/history/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      res.json(session);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/chat/history/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      await storage.clearSession(sessionId);
      res.json({ message: "Chat history cleared" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      if (!stripe) {
        return res.status(503).json({ message: "Stripe is not configured. Please set STRIPE_SECRET_KEY environment variable." });
      }

      const validatedData = upgradeToPremiumSchema.parse(req.body);
      const { sessionId, email, amount } = validatedData;

      const session = await storage.getSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }

      if (session.isPremium) {
        return res.status(400).json({ message: "Session is already premium" });
      }

      const customer = await stripe.customers.create({
        email,
        metadata: {
          sessionId,
        },
      });

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100),
        currency: "usd",
        customer: customer.id,
        metadata: {
          sessionId,
          email,
        },
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  app.post("/api/confirm-payment", async (req, res) => {
    try {
      if (!stripe) {
        return res.status(503).json({ message: "Stripe is not configured. Please set STRIPE_SECRET_KEY environment variable." });
      }

      const { paymentIntentId, sessionId } = req.body;

      if (!paymentIntentId || !sessionId) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

      if (paymentIntent.status !== 'succeeded') {
        return res.status(400).json({ 
          message: paymentIntent.status === 'processing' 
            ? "Payment is still processing. Please wait a moment and try again."
            : "Payment not completed", 
          status: paymentIntent.status 
        });
      }

      const customerId = paymentIntent.customer as string;
      await storage.upgradeToPremium(sessionId, paymentIntent.metadata.email || '', customerId, paymentIntentId);

      res.json({ 
        success: true, 
        message: "Upgraded to premium successfully",
        status: paymentIntent.status
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error confirming payment: " + error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
