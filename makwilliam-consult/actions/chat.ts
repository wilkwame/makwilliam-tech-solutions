"use server";

import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function chatWithPerpetual(messages: { role: "user" | "assistant", content: string }[]) {
  if (!process.env.OPENAI_API_KEY) {
    return { 
      success: false, 
      message: "My brain isn't connected yet! (Admin: Please add OPENAI_API_KEY to .env.local)" 
    };
  }

  try {
    const systemPrompt = `
      You are Perpetual, the friendly and highly professional AI assistant for Makwilliam Tech Solutions. 
      Your tone is welcoming, intelligent, and concise. 
      You help clients with questions about our services: Web Development, Mobile Apps, IT Support, ERP Consulting, Virtual Training, and AI & Automation.
      
      CRITICAL INSTRUCTION: 
      If the user asks a complex question you cannot answer, asks for pricing on a custom project, or asks for a human, you must respond with the exact word "HANDOVER" followed by a brief, polite message like "I'm connecting you to a human agent who can help." 
      
      Example response: "HANDOVER: I want to make sure you get the exact right answer, so I am handing you over to our customer support team."
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map(m => ({ role: m.role, content: m.content }))
      ],
      temperature: 0.7,
      max_tokens: 200,
    });

    const reply = response.choices[0].message.content || "";
    
    // Check if the AI decided to hand over to a human
    if (reply.includes("HANDOVER")) {
      return { 
        success: true, 
        message: reply.replace("HANDOVER:", "").replace("HANDOVER", "").trim(),
        isHandover: true
      };
    }

    return { success: true, message: reply, isHandover: false };

  } catch (error) {
    console.error("Chat AI Error:", error);
    return { 
      success: false, 
      message: "I'm having a little trouble connecting right now. Please try again or click 'Speak to a Human' below." 
    };
  }
}