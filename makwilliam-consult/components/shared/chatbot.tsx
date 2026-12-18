"use client";

import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, Loader2, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { chatWithPerpetual } from "@/actions/chat";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  isHandover?: boolean;
};

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { id: "1", role: "assistant", content: "Hi there! I'm Perpetual, your AI assistant. How can I help you today?" }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Show the tooltip after 3 seconds to invite the user to chat
  useEffect(() => {
    const timer = setTimeout(() => setShowTooltip(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { id: Date.now().toString(), role: "user", content: input.trim() };
    const newMessages = [...messages, userMessage];
    
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);
    setShowTooltip(false);

    // Call the AI action
    const response = await chatWithPerpetual(
      newMessages.map(m => ({ role: m.role, content: m.content }))
    );

    setMessages(prev => [
      ...prev, 
      { 
        id: Date.now().toString(), 
        role: "assistant", 
        content: response.message,
        isHandover: response.isHandover 
      }
    ]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {/* Chat Window */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="mb-4 w-[350px] sm:w-[400px] h-[500px] bg-white/80 backdrop-blur-xl border border-border shadow-2xl rounded-3xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-brand-ink text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-brand-lime flex items-center justify-center">
                  <Sparkles size={20} className="text-brand-ink" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Perpetual</h3>
                  <p className="text-xs text-white/60 flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-brand-lime animate-pulse" /> Online
                  </p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/60 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-surface-muted/30">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`flex gap-2 max-w-[85%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                    
                    {/* Avatar */}
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === "user" ? "bg-surface-muted" : "bg-brand-lime"}`}>
                      {msg.role === "user" ? <User size={14} /> : <Bot size={14} className="text-brand-ink" />}
                    </div>

                    {/* Bubble */}
                    <div className={`p-3 rounded-2xl text-sm leading-relaxed ${
                      msg.role === "user" 
                        ? "bg-brand-ink text-white rounded-tr-sm" 
                        : msg.isHandover 
                          ? "bg-red-50 text-red-800 border border-red-200 rounded-tl-sm"
                          : "bg-white border border-border/50 shadow-sm rounded-tl-sm"
                    }`}>
                      {msg.isHandover && (
                        <div className="flex items-center gap-2 mb-1 font-semibold text-xs uppercase tracking-wider text-red-600">
                          <User size={12} /> Human Agent Requested
                        </div>
                      )}
                      {msg.content}
                    </div>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex gap-2 max-w-[85%]">
                    <div className="h-8 w-8 rounded-full bg-brand-lime flex items-center justify-center shrink-0">
                      <Bot size={14} className="text-brand-ink" />
                    </div>
                    <div className="p-4 rounded-2xl bg-white border border-border/50 shadow-sm rounded-tl-sm flex items-center gap-1">
                      <span className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                      <span className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                      <span className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-bounce"></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 bg-white border-t border-border">
              <form onSubmit={handleSend} className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your message..."
                  className="rounded-full bg-surface-muted/50 border-transparent focus-visible:ring-brand-lime"
                />
                <Button type="submit" size="icon" variant="primary" className="rounded-full shrink-0" disabled={!input.trim() || isLoading}>
                  <Send size={16} />
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Introductory Tooltip */}
      <AnimatePresence>
        {!isOpen && showTooltip && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="mb-3 mr-2 bg-white px-4 py-3 rounded-2xl shadow-xl border border-border/50 text-sm font-medium relative cursor-pointer"
            onClick={() => {
              setIsOpen(true);
              setShowTooltip(false);
            }}
          >
            Speak to Perpetual
            <div className="absolute -bottom-1.5 right-6 w-3 h-3 bg-white border-b border-r border-border/50 rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          setIsOpen(!isOpen);
          setShowTooltip(false);
        }}
        className="h-16 w-16 rounded-full bg-brand-ink text-brand-lime shadow-2xl flex items-center justify-center relative group"
      >
        <span className="absolute inset-0 rounded-full bg-brand-lime/20 animate-ping group-hover:animate-none" />
        {isOpen ? <X size={28} className="text-white" /> : <MessageCircle size={28} />}
      </motion.button>
    </div>
  );
}