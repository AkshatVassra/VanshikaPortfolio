"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Sparkles, Palette, Sofa, MessageSquare, Send, X } from "lucide-react";
import { RevealOnScroll } from "@/components/animations/RevealOnScroll";
import { Button } from "@/components/ui/button";

const styleSuggestions = [
  { name: "Modern Luxury", colors: ["#faf8f5", "#c9a962", "#1a1814"], match: 94 },
  { name: "Warm Minimalist", colors: ["#f0ebe3", "#e8dfd3", "#9a9590"], match: 88 },
  { name: "Contemporary Classic", colors: ["#f5f2ed", "#dcc99a", "#1a1814"], match: 82 },
];

const furnitureRecs = [
  { name: "Tufted Platform Bed", style: "Modern Luxury", price: "₹1.2L - ₹2.5L" },
  { name: "Chevron Veneer Wardrobe", style: "Contemporary Classic", price: "₹2L - ₹4L" },
  { name: "Onyx Console Table", style: "Executive", price: "₹80K - ₹1.5L" },
  { name: "Arched CNC Headboard", style: "Modern Luxury", price: "₹60K - ₹1.2L" },
];

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const chatResponses: Record<string, string> = {
  default: "I'd be happy to help with your interior design query. Could you tell me more about your space and preferences?",
  pricing: "Our luxury interior design projects typically range from ₹5L to ₹1Cr+ depending on scope, materials, and space size. We offer a complimentary initial consultation to provide an accurate estimate.",
  timeline: "A typical residential project takes 3-6 months from concept to completion. Commercial projects may vary from 2-8 months depending on scale.",
  consultation: "You can book a free consultation through our contact page or WhatsApp. We typically respond within 24 hours and offer both in-person and virtual consultations.",
  materials: "We specialize in premium materials including taper veneer, CNC-cut MDF, lacquered glass, natural stone (Traventino, onyx, marble), and bespoke upholstery fabrics.",
};

function getChatResponse(input: string): string {
  const lower = input.toLowerCase();
  if (lower.includes("price") || lower.includes("cost") || lower.includes("budget")) return chatResponses.pricing;
  if (lower.includes("time") || lower.includes("long") || lower.includes("duration")) return chatResponses.timeline;
  if (lower.includes("consult") || lower.includes("book") || lower.includes("appointment")) return chatResponses.consultation;
  if (lower.includes("material") || lower.includes("wood") || lower.includes("marble")) return chatResponses.materials;
  return chatResponses.default;
}

export function AIAssistantClient() {
  const [activeTab, setActiveTab] = useState<"design" | "chat">("design");
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hello! I'm your AI interior design assistant. Ask me about design styles, pricing, timelines, or material recommendations." },
  ]);
  const [chatInput, setChatInput] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setUploadedImage(ev.target?.result as string);
      setResults(false);
    };
    reader.readAsDataURL(file);
  };

  const analyzeRoom = () => {
    if (!uploadedImage) return;
    setAnalyzing(true);
    setTimeout(() => {
      setAnalyzing(false);
      setResults(true);
    }, 2500);
  };

  const sendChat = () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setChatInput("");
    setTimeout(() => {
      setChatMessages((prev) => [...prev, { role: "assistant", content: getChatResponse(userMsg) }]);
    }, 800);
  };

  return (
    <div className="pt-24 section-padding ambient-gradient min-h-screen">
      <div className="max-w-7xl mx-auto">
        <RevealOnScroll>
          <p className="label-sm text-champagne mb-4">AI-Powered</p>
          <h1 className="heading-lg text-elegant-black mb-4">Design Assistant</h1>
          <p className="text-soft-gray max-w-2xl mb-12">
            Upload a room photo for instant style suggestions, or chat with our AI design expert.
          </p>
        </RevealOnScroll>

        {/* Tabs */}
        <div className="flex gap-4 mb-10">
          {[
            { id: "design" as const, label: "Room Analysis", icon: Sparkles },
            { id: "chat" as const, label: "Design Chatbot", icon: MessageSquare },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all ${
                activeTab === id
                  ? "bg-elegant-black text-ivory"
                  : "glass-card text-elegant-black hover:border-champagne/30"
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "design" ? (
            <motion.div
              key="design"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8"
            >
              {/* Upload */}
              <div className="glass-card rounded-2xl p-8">
                <h3 className="heading-md text-elegant-black mb-6">Upload Room Image</h3>
                {!uploadedImage ? (
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="w-full aspect-[4/3] rounded-xl border-2 border-dashed border-warm-beige hover:border-champagne transition-colors flex flex-col items-center justify-center gap-4"
                  >
                    <Upload size={32} className="text-champagne" />
                    <span className="text-soft-gray">Drop an image or click to upload</span>
                  </button>
                ) : (
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden">
                    <img src={uploadedImage} alt="Uploaded room" className="object-cover" />
                    <button
                      onClick={() => { setUploadedImage(null); setResults(false); }}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-elegant-black/80 flex items-center justify-center"
                    >
                      <X size={14} className="text-ivory" />
                    </button>
                  </div>
                )}
                <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                {uploadedImage && !results && (
                  <Button variant="gold" className="w-full mt-6" onClick={analyzeRoom} disabled={analyzing}>
                    {analyzing ? "Analyzing..." : "Analyze Room"}
                    <Sparkles size={16} />
                  </Button>
                )}
              </div>

              {/* Results */}
              <div className="space-y-6">
                {analyzing && (
                  <div className="glass-card rounded-2xl p-8 text-center">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="w-12 h-12 border-2 border-champagne border-t-transparent rounded-full mx-auto mb-4"
                    />
                    <p className="text-soft-gray">Analyzing your space...</p>
                  </div>
                )}

                {results && (
                  <>
                    <div className="glass-card rounded-2xl p-6">
                      <h4 className="label-sm text-champagne mb-4 flex items-center gap-2">
                        <Palette size={14} /> Style Matches
                      </h4>
                      <div className="space-y-4">
                        {styleSuggestions.map((style) => (
                          <div key={style.name} className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-elegant-black">{style.name}</p>
                              <div className="flex gap-1 mt-1">
                                {style.colors.map((c) => (
                                  <div key={c} className="w-5 h-5 rounded-full" style={{ backgroundColor: c }} />
                                ))}
                              </div>
                            </div>
                            <span className="text-champagne font-medium">{style.match}%</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="glass-card rounded-2xl p-6">
                      <h4 className="label-sm text-champagne mb-4 flex items-center gap-2">
                        <Sofa size={14} /> Furniture Recommendations
                      </h4>
                      <div className="space-y-3">
                        {furnitureRecs.map((item) => (
                          <div key={item.name} className="flex justify-between items-center py-2 border-b border-warm-beige last:border-0">
                            <div>
                              <p className="text-sm text-elegant-black">{item.name}</p>
                              <p className="text-xs text-soft-gray">{item.style}</p>
                            </div>
                            <span className="text-xs text-champagne">{item.price}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {!analyzing && !results && (
                  <div className="glass-card rounded-2xl p-8 text-center text-soft-gray">
                    Upload a room image to receive AI-powered style suggestions, color palettes, and furniture recommendations.
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="glass-card rounded-2xl overflow-hidden max-w-3xl mx-auto"
            >
              <div className="h-[500px] overflow-y-auto p-6 space-y-4" data-lenis-prevent>
                {chatMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                        msg.role === "user"
                          ? "bg-elegant-black text-ivory"
                          : "bg-warm-beige/50 text-elegant-black"
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-warm-beige p-4 flex gap-3">
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendChat()}
                 
                  className="flex-1 px-4 py-3 rounded-xl bg-ivory border border-warm-beige focus:border-champagne focus:outline-none"
                />
                <Button variant="gold" onClick={sendChat}>
                  <Send size={16} />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
