"use client"

import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion } from "motion/react"
import { cn } from "@/lib/utils"

const tiers = [
  {
    name: "Gratis",
    price: "Rp 0",
    period: "/selamanya",
    description: "Coba gratis tanpa risiko. Cocok untuk mencoba platform.",
    popular: false,
    features: [
      "1 bot WhatsApp",
      "500 pesan/hari",
      "Fitur AI dasar",
      "Riwayat chat 7 hari",
      "Dukungan email",
    ],
  },
  {
    name: "Pro",
    price: "Rp 99K",
    period: "/bulan",
    description: "Untuk bisnis yang serius mengotomatisasi layanan pelanggan.",
    popular: true,
    features: [
      "3 bot WhatsApp",
      "5.000 pesan/hari",
      "AI dengan Knowledge Base",
      "Riwayat chat 90 hari",
      "Kustomisasi bot",
      "Analitik lengkap",
      "Dukungan prioritas",
    ],
  },
  {
    name: "Enterprise",
    price: "Rp 299K",
    period: "/bulan",
    description: "Solusi lengkap untuk perusahaan dengan kebutuhan tinggi.",
    popular: false,
    features: [
      "Bot tidak terbatas",
      "Pesan tidak terbatas",
      "Semua fitur Pro",
      "Riwayat chat 1 tahun",
      "Dedicated support",
      "SLA 99.99%",
      "Onboarding khusus",
    ],
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
}

export function Pricing() {
  return (
    <section id="pricing" className="py-16 md:py-24">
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
            Harga <span className="text-blue-600">Terjangkau</span>
          </h2>
          <p className="text-lg text-gray-600 leading-relaxed">
            Pilih paket yang sesuai dengan kebutuhan bisnis Anda. Bisa upgrade kapan saja.
          </p>
        </motion.div>

        {/* Pricing cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="grid md:grid-cols-3 gap-6 lg:gap-8"
        >
          {tiers.map((tier) => (
            <motion.div
              key={tier.name}
              variants={cardVariants}
              className={cn(
                "relative bg-white rounded-2xl border p-6 sm:p-8 flex flex-col",
                tier.popular
                  ? "border-blue-200 shadow-md ring-1 ring-blue-100"
                  : "border-gray-100 shadow-sm"
              )}
            >
              {tier.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs font-semibold px-4 py-1 rounded-full">
                  POPULER
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{tier.name}</h3>
                <p className="text-sm text-gray-500 mb-4">{tier.description}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-gray-900">{tier.price}</span>
                  <span className="text-sm text-gray-500">{tier.period}</span>
                </div>
              </div>

              <ul className="space-y-3 mb-8 flex-1">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm text-gray-600">
                    <Check size={16} className="text-blue-600 mt-0.5 shrink-0" strokeWidth={2.5} />
                    {feature}
                  </li>
                ))}
              </ul>

              <Button
                className={cn(
                  "w-full h-10",
                  tier.popular
                    ? "bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                )}
                variant={tier.popular ? "default" : "outline"}
                render={<a href="/signup" />}
              >
                {tier.name === "Gratis" ? "Mulai Gratis" : "Pilih Paket"}
              </Button>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
