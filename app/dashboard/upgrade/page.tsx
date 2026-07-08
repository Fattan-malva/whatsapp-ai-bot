"use client"

import { useState, useEffect } from "react"
import { motion } from "motion/react"
import { Check, Zap, Crown, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

type UserProfile = {
  plan?: string
  email: string
}

function getToken(): string {
  return document.cookie.replace(
    /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
    "$1"
  )
}

const tiers = [
  {
    id: "free",
    name: "Gratis",
    price: "Rp0",
    period: "/bulan",
    icon: Star,
    color: "text-gray-600",
    bgColor: "bg-gray-50",
    borderColor: "border-gray-200",
    features: [
      "1 nomor WhatsApp",
      "100 pesan/hari",
      "Knowledge base dasar",
      "Riwayat chat 7 hari",
      "Dukungan email",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "Rp99K",
    period: "/bulan",
    icon: Zap,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    popular: true,
    features: [
      "3 nomor WhatsApp",
      "Pesan tidak terbatas",
      "Knowledge base lengkap",
      "Riwayat chat 30 hari",
      "System prompt kustom",
      "Prioritas dukungan",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Rp299K",
    period: "/bulan",
    icon: Crown,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    features: [
      "Nomor tidak terbatas",
      "Pesan tidak terbatas",
      "Knowledge base premium",
      "Riwayat chat tidak terbatas",
      "Semua fitur kustom",
      "Dukungan prioritas 24/7",
      "API akses",
      "Onboarding khusus",
    ],
  },
]

export default function UpgradePage() {
  const [currentPlan, setCurrentPlan] = useState<string>("free")
  const [loading, setLoading] = useState(true)
  const token = typeof window !== "undefined" ? getToken() : ""

  useEffect(() => {
    if (!token) return
    fetch("/api/user/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data: UserProfile) => setCurrentPlan(data.plan || "free"))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleUpgrade = async (tierId: string) => {
    if (tierId === currentPlan) return
    try {
      const res = await fetch("/api/payment/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ plan: tierId }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      }
    } catch {
      alert("Gagal memproses upgrade. Silakan coba lagi.")
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h1 className="text-2xl font-semibold text-gray-900">
          Pilih Paket Anda
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Tingkatkan bot WhatsApp AI Anda dengan paket yang sesuai.
        </p>
      </div>

      {!loading && (
        <div className="text-center">
          <Badge className="bg-gray-100 text-gray-600">
            Paket saat ini:{" "}
            {currentPlan === "free"
              ? "Gratis"
              : currentPlan === "pro"
                ? "Pro"
                : "Enterprise"}
          </Badge>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {tiers.map((tier, index) => {
          const Icon = tier.icon
          const isCurrent = tier.id === currentPlan

          return (
            <motion.div
              key={tier.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * index, duration: 0.3 }}
            >
              <Card
                className={`relative border-2 ${
                  tier.popular
                    ? "border-blue-300 shadow-sm"
                    : tier.borderColor
                }`}
              >
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-blue-600 text-white px-3">
                      Terpopuler
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center">
                  <div
                    className={`mx-auto flex size-12 items-center justify-center rounded-full ${tier.bgColor}`}
                  >
                    <Icon className={`size-6 ${tier.color}`} fill="currentColor" />
                  </div>
                  <CardTitle className="mt-2 text-lg">{tier.name}</CardTitle>
                  <div className="mt-1">
                    <span className="text-3xl font-bold text-gray-900">
                      {tier.price}
                    </span>
                    <span className="text-sm text-gray-500">
                      {tier.period}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {tier.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2 text-sm text-gray-600"
                      >
                        <Check
                          className="mt-0.5 size-4 shrink-0 text-green-500"
                          strokeWidth={2.5}
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button
                    onClick={() => handleUpgrade(tier.id)}
                    disabled={isCurrent}
                    className={`w-full ${
                      tier.popular
                        ? "bg-blue-600 text-white hover:bg-blue-700"
                        : isCurrent
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {isCurrent ? "Paket Saat Ini" : "Pilih Paket"}
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
