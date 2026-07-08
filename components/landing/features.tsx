"use client"

import {
  Bot,
  Database,
  Smartphone,
  MessageCircle,
  SlidersHorizontal,
  BarChart3,
} from "lucide-react"
import { motion } from "motion/react"

const features = [
  {
    icon: Bot,
    title: "AI Cerdas",
    description:
      "Ditenagai Google Gemini AI dengan fallback otomatis untuk memahami dan merespons pertanyaan pelanggan secara alami.",
  },
  {
    icon: Database,
    title: "Knowledge Base",
    description:
      "Upload file teks atau dokumen sebagai sumber pengetahuan khusus bisnis Anda. AI akan menjawab berdasarkan data tersebut.",
  },
  {
    icon: Smartphone,
    title: "Multi-Device",
    description:
      "Hubungkan beberapa nomor WhatsApp sekaligus. Kelola semua percakapan dari satu dashboard terpusat.",
  },
  {
    icon: MessageCircle,
    title: "Riwayat Chat",
    description:
      "Semua riwayat percakapan tersimpan aman. Lihat kembali kapan saja untuk evaluasi layanan pelanggan.",
  },
  {
    icon: SlidersHorizontal,
    title: "Kustomisasi Bot",
    description:
      "Sesuaikan karakter, nada bicara, dan batasan bot agar sesuai dengan identitas brand bisnis Anda.",
  },
  {
    icon: BarChart3,
    title: "Analitik",
    description:
      "Pantau kinerja bot dengan grafik interaktif. Lihat jumlah pesan, pengguna aktif, dan tingkat kepuasan.",
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
}

export function Features() {
  return (
    <section id="features" className="py-16 md:py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight mb-4">
            Fitur <span className="text-blue-600">Lengkap</span>
          </h2>
          <p className="text-lg text-gray-600 leading-relaxed">
            Semua yang Anda butuhkan untuk mengotomatisasi WhatsApp bisnis dengan AI dalam satu platform terintegrasi.
          </p>
        </motion.div>

        {/* Feature grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md hover:border-gray-200 transition-all duration-200"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                  <Icon size={22} className="text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}
