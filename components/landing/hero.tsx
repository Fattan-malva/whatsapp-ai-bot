"use client"

import Link from "next/link"
import { Sparkles, ArrowRight, Zap, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion } from "motion/react"

function ChatMessage({
  align,
  text,
  time,
}: {
  align: "left" | "right"
  text: string
  time: string
}) {
  const isOutgoing = align === "right"
  return (
    <div className={`flex ${isOutgoing ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
          isOutgoing
            ? "bg-blue-600 text-white rounded-br-md"
            : "bg-gray-100 text-gray-800 rounded-bl-md"
        }`}
      >
        <p>{text}</p>
        <span
          className={`block text-[10px] mt-1 ${
            isOutgoing ? "text-blue-200" : "text-gray-400"
          }`}
        >
          {time}
        </span>
      </div>
    </div>
  )
}

const messages = [
  { align: "left" as const, text: "Halo kak, saya mau tanya produk terbaru", time: "10:32" },
  { align: "right" as const, text: "Hai kak! Tentu, produk terbaru kami adalah SmartPro X dengan fitur AI-enhanced.", time: "10:32" },
  { align: "left" as const, text: "Berapa harganya kak?", time: "10:33" },
  { align: "right" as const, text: "Untuk SmartPro X, harganya mulai dari Rp 2.500.000.", time: "10:33" },
]

function ChatPreview() {
  return (
    <div className="relative">
      {/* Floating badges */}
      <motion.div
        className="absolute -top-4 -right-4 z-10 flex items-center gap-1.5 bg-white rounded-full px-4 py-2 border border-gray-100 shadow-sm text-sm font-medium text-gray-700"
        style={{ animation: "float 3s ease-in-out infinite" }}
      >
        <Zap size={16} className="text-yellow-500" fill="currentColor" />
        Respon &lt; 2 detik
      </motion.div>
      <motion.div
        className="absolute -bottom-4 -left-4 z-10 flex items-center gap-1.5 bg-white rounded-full px-4 py-2 border border-gray-100 shadow-sm text-sm font-medium text-gray-700"
        style={{ animation: "float-delayed 3s ease-in-out infinite" }}
      >
        <Clock size={16} className="text-blue-500" fill="currentColor" />
        24/7 Otomatis
      </motion.div>

      {/* Chat card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 bg-gray-50/50">
          <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold text-sm">
            W
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">WaBot AI Assistant</p>
            <p className="text-xs text-green-600 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
              Online
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="p-4 space-y-3">
          {messages.map((msg, i) => (
            <ChatMessage key={i} align={msg.align} text={msg.text} time={msg.time} />
          ))}
        </div>

        {/* Input bar */}
        <div className="px-4 py-3 border-t border-gray-100 bg-white">
          <div className="flex items-center gap-2 bg-gray-50 rounded-full px-4 py-2">
            <span className="text-sm text-gray-400 flex-1">Ketik pesan...</span>
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center">
              <ArrowRight size={14} className="text-white" strokeWidth={2.5} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Hero() {
  return (
    <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden">
      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-blue-50/40 via-transparent to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: value prop */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-200 rounded-full px-3.5 py-1.5 text-sm font-medium text-blue-700 mb-6">
              <Sparkles size={14} fill="currentColor" />
              Powered by AI
            </div>

            {/* Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 leading-[1.1] mb-6">
              Otomatisasi WhatsApp dengan{" "}
              <span className="text-blue-600">Kecerdasan Buatan</span>
            </h1>

            {/* Subtext */}
            <p className="text-lg text-gray-600 leading-relaxed max-w-lg mb-8">
              Hubungkan WhatsApp bisnis Anda dengan AI cerdas. Balas pelanggan secara otomatis, cepat, dan akurat 24/7 tanpa henti.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 mb-12">
              <Button
                className="bg-blue-600 text-white hover:bg-blue-700 shadow-sm h-11 px-6 text-base"
                render={<a href="/signup" />}
              >
                Mulai Gratis
              </Button>
              <Button
                variant="outline"
                className="border-gray-300 text-gray-700 hover:bg-gray-50 h-11 px-6 text-base"
                render={<a href="#features" />}
              >
                Lihat Fitur
              </Button>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-8">
              <div>
                <p className="text-2xl font-bold text-gray-900">500+</p>
                <p className="text-sm text-gray-500">Pengguna Aktif</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">10K+</p>
                <p className="text-sm text-gray-500">Pesan/Hari</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">99.9%</p>
                <p className="text-sm text-gray-500">Uptime</p>
              </div>
            </div>
          </motion.div>

          {/* Right: chat preview */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            className="relative"
          >
            <ChatPreview />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
