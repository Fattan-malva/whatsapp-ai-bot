"use client"

import { useState, useEffect } from "react"
import { motion } from "motion/react"
import {
  MessageCircle,
  Users,
  Plug,
  Unplug,
  QrCode,
  ArrowRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

type Stats = {
  connectedWhatsApp: number
  messagesToday: number
  activeUsers: number
}

type WaStatus = {
  connected: boolean
  qr?: string
  phone?: string
}

function getToken(): string {
  return document.cookie.replace(
    /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
    "$1"
  )
}

export default function DashboardPage() {
  const [user, setUser] = useState<{ name?: string; email: string } | null>(
    null
  )
  const [stats, setStats] = useState<Stats | null>(null)
  const [waStatus, setWaStatus] = useState<WaStatus>({ connected: false })
  const [loading, setLoading] = useState(true)
  const [waLoading, setWaLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const token = typeof window !== "undefined" ? getToken() : ""

  useEffect(() => {
    if (!token) return
    const headers = { Authorization: `Bearer ${token}` }

    Promise.all([
      fetch("/api/user/me", { headers }).then((r) => r.json()),
      fetch("/api/stats", { headers }).then((r) => r.json()),
      fetch("/api/whatsapp/status", { headers }).then((r) => r.json()),
    ])
      .then(([userData, statsData, waData]) => {
        setUser(userData)
        setStats(statsData)
        setWaStatus(waData)
      })
      .catch(() => setError("Gagal memuat data"))
      .finally(() => setLoading(false))
  }, [])

  const handleConnect = async () => {
    setWaLoading(true)
    try {
      const res = await fetch("/api/whatsapp/connect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await res.json()
      setWaStatus(data)
    } catch {
      setError("Gagal menghubungkan WhatsApp")
    }
    setWaLoading(false)
  }

  const handleDisconnect = async () => {
    setWaLoading(true)
    try {
      await fetch("/api/whatsapp/disconnect", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      })
      setWaStatus({ connected: false })
    } catch {
      setError("Gagal memutuskan WhatsApp")
    }
    setWaLoading(false)
  }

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

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Selamat datang{user?.name ? `, ${user.name}` : ""} 👋
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Kelola bot WhatsApp AI Anda dari sini.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05, duration: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-gray-500">
                <MessageCircle className="size-4 text-green-500" fill="currentColor" />
                WhatsApp Terhubung
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold text-gray-900">
                {stats?.connectedWhatsApp ?? 0}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-gray-500">
                <MessageCircle
                  className="size-4 text-blue-500"
                  fill="currentColor"
                />
                Pesan Hari Ini
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold text-gray-900">
                {stats?.messagesToday ?? 0}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm font-medium text-gray-500">
                <Users className="size-4 text-purple-500" fill="currentColor" />
                Pengguna Aktif
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold text-gray-900">
                {stats?.activeUsers ?? 0}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">
                Status WhatsApp
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Badge
                  variant={waStatus.connected ? "default" : "secondary"}
                  className={
                    waStatus.connected
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-600"
                  }
                >
                  {waStatus.connected ? "Tersambung" : "Terputus"}
                </Badge>
                {waStatus.phone && (
                  <span className="text-sm text-gray-500">
                    {waStatus.phone}
                  </span>
                )}
              </div>

              {!waStatus.connected && (
                <div className="flex items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50 p-6">
                  <div className="text-center">
                    <QrCode className="mx-auto size-10 text-gray-300" />
                    <p className="mt-2 text-xs text-gray-400">
                      Scan QR code untuk menghubungkan
                    </p>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                {!waStatus.connected ? (
                  <Button
                    onClick={handleConnect}
                    disabled={waLoading}
                    className="bg-blue-600 text-white hover:bg-blue-700"
                  >
                    {waLoading ? (
                      <div className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <Plug className="size-4" fill="currentColor" />
                    )}
                    {waLoading ? "Menghubungkan..." : "Hubungkan"}
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    onClick={handleDisconnect}
                    disabled={waLoading}
                    className="text-red-600"
                  >
                    {waLoading ? (
                      <div className="size-4 animate-spin rounded-full border-2 border-red-600 border-t-transparent" />
                    ) : (
                      <Unplug className="size-4" />
                    )}
                    {waLoading ? "Memutuskan..." : "Putuskan"}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium">
                Aktivitas Terbaru
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats && stats.messagesToday > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      Total pesan hari ini
                    </span>
                    <span className="font-medium text-gray-900">
                      {stats.messagesToday}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      WhatsApp terhubung
                    </span>
                    <span className="font-medium text-gray-900">
                      {stats.connectedWhatsApp}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      Pengguna aktif
                    </span>
                    <span className="font-medium text-gray-900">
                      {stats.activeUsers}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="py-4 text-center">
                  <p className="text-sm text-gray-400">
                    Belum ada aktivitas. Hubungkan WhatsApp dan mulai gunakan
                    bot Anda.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  )
}
