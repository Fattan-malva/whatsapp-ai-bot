"use client"

import { Star } from "lucide-react"
import { motion } from "motion/react"

const testimonials = [
  {
    name: "Budi Santoso",
    role: "CEO",
    company: "TokoMaju",
    avatar: "BS",
    color: "bg-blue-600",
    rating: 5,
    text: "Sejak pakai WaBot AI, tim customer service kami bisa fokus ke hal lain. Botnya cerdas banget, pelanggan puas dengan respon cepat.",
  },
  {
    name: "Siti Rahma",
    role: "Owner",
    company: "KafeDigital",
    avatar: "SR",
    color: "bg-emerald-600",
    rating: 5,
    text: "Fitur Knowledge Base-nya luar biasa. Kami tinggal upload menu dan FAQ, bot langsung bisa jawab pertanyaan pelanggan 24/7.",
  },
  {
    name: "Adi Pratama",
    role: "Marketing Manager",
    company: "StartupXYZ",
    avatar: "AP",
    color: "bg-violet-600",
    rating: 4,
    text: "Integrasinya mudah, dashboardnya intuitif. Analitiknya membantu kami melihat pola pertanyaan pelanggan. Highly recommended!",
  },
]

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={14}
          className={i < count ? "text-yellow-400" : "text-gray-200"}
          fill={i < count ? "currentColor" : "none"}
        />
      ))}
    </div>
  )
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
}

export function Testimonials() {
  return (
    <section id="testimonials" className="py-16 md:py-24 bg-gray-50">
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
            Apa Kata <span className="text-blue-600">Pengguna</span>
          </h2>
          <p className="text-lg text-gray-600 leading-relaxed">
            Lihat bagaimana WaBot AI membantu bisnis di Indonesia berkembang.
          </p>
        </motion.div>

        {/* Testimonials grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="grid md:grid-cols-3 gap-6 lg:gap-8"
        >
          {testimonials.map((t) => (
            <motion.div
              key={t.name}
              variants={cardVariants}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8"
            >
              <StarRating count={t.rating} />
              <p className="text-sm text-gray-600 leading-relaxed mt-4 mb-6">
                &ldquo;{t.text}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full ${t.color} flex items-center justify-center text-white font-medium text-sm`}
                >
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{t.name}</p>
                  <p className="text-xs text-gray-500">
                    {t.role}, {t.company}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
