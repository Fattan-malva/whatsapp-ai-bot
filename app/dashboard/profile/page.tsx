"use client"

import { useState, useEffect } from "react"
import { motion } from "motion/react"
import { User, Mail, CalendarCheck, Crown } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

type UserProfile = {
  email: string
  name?: string
  plan?: string
  created_at?: string
}

function getToken(): string {
  return document.cookie.replace(
    /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
    "$1"
  )
}

const planLabels: Record<string, string> = {
  free: "Gratis",
  pro: "Pro",
  enterprise: "Enterprise",
}

const planColors: Record<string, string> = {
  free: "bg-gray-100 text-gray-700",
  pro: "bg-blue-50 text-blue-700",
  enterprise: "bg-purple-50 text-purple-700",
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const token = typeof window !== "undefined" ? getToken() : ""

  useEffect(() => {
    if (!token) return
    fetch("/api/user/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => setProfile(data))
      .catch(() => setError("Gagal memuat profil"))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="size-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-sm text-red-500">{error}</p>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-sm text-gray-400">Profil tidak ditemukan.</p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Profil Saya</h1>
        <p className="mt-1 text-sm text-gray-500">
          Informasi akun dan langganan Anda.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="flex flex-col items-center py-8">
              <Avatar size="lg" className="mb-4">
                <AvatarFallback className="bg-blue-600 text-lg text-white">
                  {(profile.name || profile.email)[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <h2 className="text-lg font-semibold text-gray-900">
                {profile.name || "Pengguna"}
              </h2>
              <p className="text-sm text-gray-500">{profile.email}</p>
              {profile.plan && (
                <Badge
                  className={`mt-3 ${planColors[profile.plan] || "bg-gray-100 text-gray-700"}`}
                >
                  <Crown className="mr-1 size-3" fill="currentColor" />
                  {planLabels[profile.plan] || profile.plan}
                </Badge>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Detail Akun</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="size-4 text-gray-400" />
                <span className="text-gray-500">Email</span>
                <span className="ml-auto font-medium text-gray-900">
                  {profile.email}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Crown className="size-4 text-gray-400" />
                <span className="text-gray-500">Paket</span>
                <span className="ml-auto font-medium text-gray-900">
                  {planLabels[profile.plan || "free"] || "Gratis"}
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <CalendarCheck className="size-4 text-gray-400" />
                <span className="text-gray-500">Anggota Sejak</span>
                <span className="ml-auto font-medium text-gray-900">
                  {profile.created_at
                    ? new Date(profile.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : "-"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  )
}
