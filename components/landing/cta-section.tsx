"use client"

import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { motion } from "motion/react"

export function CtaSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl bg-blue-600 px-6 py-16 sm:px-16 sm:py-20 text-center"
        >
          {/* Decorative blobs */}
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-64 h-64 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-64 h-64 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
              Siap Otomatisasi WhatsApp Bisnis Anda?
            </h2>
            <p className="text-blue-100 text-lg max-w-lg mx-auto mb-8">
              Bergabung dengan ratusan bisnis di Indonesia yang sudah menggunakan WaBot AI.
            </p>
            <Button
              className="bg-white text-blue-600 hover:bg-blue-50 shadow-sm h-11 px-7 text-base"
              render={<a href="/signup" />}
            >
              Mulai Gratis Sekarang
              <ArrowRight size={16} strokeWidth={2.5} className="ml-1.5" />
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
