import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Bot, Send, Sparkles, X, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const PLACEHOLDER_RESPONSES = [
  "Köszönöm az igényeit! Egy 2-3 személyes, kompakt lakóautót ajánlanék Önnek. A VANLIFE 540 modell tökéletes választás lenne, klasszikus alaprajzzal és Webasto állófűtéssel. Szeretné, ha beállítanám ezeket?",
  "Remek választás! Családi használatra a VANTIME 640 modellt javasolnám Family Suite alaprajzzal, ami 4 fő kényelmes alvását biztosítja. Érdekli ez az irány?",
  "Értem, prémium felszereltséget keres! A VANLIFE 600 PLATINUM Comfort alaprajzzal, lítium akkumulátorral és napelemes rendszerrel ideális lenne. Konfiguráljuk be?",
];

export default function AiChatBox() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Simulated response (not connected yet)
    setTimeout(() => {
      const response: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: PLACEHOLDER_RESPONSES[messages.length % PLACEHOLDER_RESPONSES.length],
      };
      setMessages((prev) => [...prev, response]);
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Toggle button */}
      {!isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed bottom-24 right-6 z-50"
        >
          <Button
            onClick={() => setIsOpen(true)}
            size="lg"
            className="rounded-full shadow-xl gap-2 px-5 bg-primary hover:bg-primary/90"
          >
            <Sparkles size={18} />
            AI Asszisztens
          </Button>
        </motion.div>
      )}

      {/* Chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed bottom-24 right-6 z-50 w-[380px] max-h-[520px] flex flex-col"
          >
            <Card className="flex flex-col overflow-hidden shadow-2xl border-primary/20">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 bg-primary text-primary-foreground">
                <div className="flex items-center gap-2">
                  <Bot size={20} />
                  <div>
                    <p className="font-semibold text-sm">AI Konfigurátor</p>
                    <p className="text-xs opacity-80">Mondja el, milyen lakóautót keres!</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-primary-foreground hover:bg-primary-foreground/20"
                  onClick={() => setIsOpen(false)}
                >
                  <X size={16} />
                </Button>
              </div>

              {/* Messages */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[340px] min-h-[200px] bg-background">
                {messages.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-center py-8 gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <MessageSquare size={24} className="text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Üdvözöljük!</p>
                      <p className="text-xs text-muted-foreground mt-1 max-w-[260px]">
                        Írja le, milyen lakóautót keres, és az AI asszisztens segít a konfigurációban.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2 justify-center">
                      {["Családi lakóautó 4 főre", "Kompakt túrabusz pároknak", "Prémium felszereltség"].map((s) => (
                        <button
                          key={s}
                          onClick={() => { setInput(s); }}
                          className="text-xs px-3 py-1.5 rounded-full border border-border bg-muted/50 text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "flex",
                      msg.role === "user" ? "justify-end" : "justify-start"
                    )}
                  >
                    <div
                      className={cn(
                        "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground rounded-br-md"
                          : "bg-muted text-foreground rounded-bl-md"
                      )}
                    >
                      {msg.content}
                    </div>
                  </motion.div>
                ))}

                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-start"
                  >
                    <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
                      <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:0ms]" />
                      <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:150ms]" />
                      <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:300ms]" />
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Input */}
              <div className="p-3 border-t border-border bg-card">
                <div className="flex gap-2">
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Pl.: Családi lakóautó 4 főre, napelemes..."
                    className="min-h-[40px] max-h-[80px] resize-none text-sm"
                    rows={1}
                  />
                  <Button
                    onClick={handleSend}
                    size="icon"
                    disabled={!input.trim() || isTyping}
                    className="shrink-0 h-10 w-10"
                  >
                    <Send size={16} />
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1.5 text-center">
                  AI asszisztens • Hamarosan elérhető
                </p>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
