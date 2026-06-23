"use client";

import { useState, useRef, useEffect } from "react";
import { useStore } from "@/store/useStore";
import { MessageSquare, X, Send, Bot, User, RefreshCw, Sparkles, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function OceanGPT() {
  const { chatOpen, setChatOpen, chatHistory, addChatMessage, clearChatHistory } = useStore();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestions = [
    "What is the average ocean temperature?",
    "List species in the biodiversity catalog",
    "Explain eDNA sequence alignment",
    "Show recent Sagar Sampada surveys"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (chatOpen) {
      scrollToBottom();
    }
  }, [chatOpen, chatHistory]);

  const handleSend = async (textToSend?: string) => {
    const messageText = textToSend || input;
    if (!messageText.trim()) return;

    if (!textToSend) setInput("");

    // Add user message
    addChatMessage({ role: "user", content: messageText });
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatHistory, { role: "user", content: messageText }]
        })
      });
      const data = await response.json();
      if (data.reply) {
        addChatMessage({ role: "assistant", content: data.reply });
      } else {
        addChatMessage({ role: "assistant", content: "Error communicating with the research network. Please try again." });
      }
    } catch (error) {
      addChatMessage({ role: "assistant", content: "Connection timeout. Please ensure the local database server is responsive." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Chat Trigger Button */}
      <button
        onClick={() => setChatOpen(!chatOpen)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-500 to-teal-500 text-white shadow-2xl hover:scale-110 active:scale-95 transition-all duration-200"
        title="Ask OceanGPT"
      >
        {chatOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
        {!chatOpen && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-cyan-500"></span>
          </span>
        )}
      </button>

      {/* Floating Chat Panel */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 z-50 w-[420px] max-w-[calc(100vw-32px)] h-[560px] flex flex-col rounded-2xl border border-glass-border bg-[#010c1c]/95 backdrop-blur-xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-ocean-medium to-[#020c1c] border-b border-glass-border px-4 py-3">
              <div className="flex items-center space-x-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-950 border border-cyan-500">
                  <Bot className="h-4.5 w-4.5 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center">
                    OceanGPT
                    <Sparkles className="h-3 w-3 text-cyan-400 ml-1.5 animate-pulse" />
                  </h3>
                  <p className="text-[10px] text-slate-400">CMLRE Marine AI Assistant</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={clearChatHistory}
                  className="p-1 rounded text-slate-400 hover:text-white hover:bg-ocean-medium/55 transition-colors"
                  title="Clear Chat"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setChatOpen(false)}
                  className="p-1 rounded text-slate-400 hover:text-white hover:bg-ocean-medium/55 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatHistory.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex items-start space-x-2.5 ${msg.role === "user" ? "flex-row-reverse space-x-reverse" : ""}`}
                >
                  <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold ${
                    msg.role === "user" 
                      ? "bg-teal-950 border-teal-500 text-teal-400" 
                      : "bg-cyan-950 border-cyan-500 text-cyan-400"
                  }`}>
                    {msg.role === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                  </div>

                  <div className={`rounded-xl px-3.5 py-2 text-xs leading-relaxed max-w-[80%] ${
                    msg.role === "user"
                      ? "bg-teal-950/40 border border-teal-800 text-teal-100"
                      : "bg-cyan-950/20 border border-cyan-900/60 text-slate-200"
                  }`}>
                    {msg.content.split("\n").map((line, lIdx) => (
                      <p key={lIdx} className={lIdx > 0 ? "mt-1.5" : ""}>
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
              
              {loading && (
                <div className="flex items-start space-x-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-950 border border-cyan-500 text-cyan-400">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                  <div className="rounded-xl px-3.5 py-2 bg-cyan-950/20 border border-cyan-900/60 text-slate-400 text-xs">
                    <div className="flex space-x-1 py-1">
                      <span className="block h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-400"></span>
                      <span className="block h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-400 [animation-delay:0.2s]"></span>
                      <span className="block h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-400 [animation-delay:0.4s]"></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions & Input */}
            <div className="border-t border-glass-border bg-[#010813] p-3 space-y-2">
              {chatHistory.length === 1 && !loading && (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold text-slate-400 flex items-center px-1">
                    <HelpCircle className="h-3 w-3 text-cyan-400 mr-1" />
                    SUGGESTED QUERIES
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestions.map((sug, sIdx) => (
                      <button
                        key={sIdx}
                        onClick={() => handleSend(sug)}
                        className="text-[10px] text-slate-300 hover:text-cyan-400 bg-ocean-medium/40 border border-glass-border hover:border-cyan-800 px-2 py-1 rounded-md transition-all text-left"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <form
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                className="flex items-center space-x-2 bg-ocean-dark border border-glass-border focus-within:border-cyan-500 rounded-lg p-1 transition-all"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask OceanGPT a question..."
                  className="flex-1 bg-transparent px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="flex h-8 w-8 items-center justify-center rounded-md bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-40 disabled:hover:bg-cyan-600 transition-colors"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
