"use client"

import { useState, useEffect } from "react"
import { motion } from "motion/react"
import { Save, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

type Settings = {
  botName: string
  systemPrompt: string
  welcomeMessage: string
  maxHistory: number
}

function getToken(): string {
  return document.cookie.replace(
    /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
    "$1"
  )
}

export default function SettingsPage() {
  const [form, setForm] = useState<Settings>({
    botName: "",
    systemPrompt: "",
    welcomeMessage: "",
    maxHistory: 50,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [validation, setValidation] = useState<Record<string, string>>({})
  const token = typeof window !== "undefined" ? getToken() : ""

  useEffect(() => {
    if (!token) return
    fetch("/api/settings", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setForm({
          botName: data.botName || data.bot_name || "",
          systemPrompt: data.systemPrompt || data.system_prompt || "",
          welcomeMessage: data.welcomeMessage || data.welcome_message || "",
          maxHistory: data.maxHistory ?? data.max_history ?? 50,
        })
      })
      .catch(() => setError("Gagal memuat pengaturan"))
      .finally(() => setLoading(false))
  }, [])

  const validate = (): boolean => {
    const errs: Record<string, string> = {}
    if (!form.botName.trim()) errs.botName = "Nama bot wajib diisi"
    if (!form.systemPrompt.trim())
      errs.systemPrompt = "System prompt wajib diisi"
    if (form.maxHistory < 1) errs.maxHistory = "Minimal 1"
    if (form.maxHistory > 500) errs.maxHistory = "Maksimal 500"
    setValidation(errs)
    return Object.keys(errs).length === 0
  }

  const handleSave = async () => {
    if (!validate()) return
    setSaving(true)
    setError(null)
    setSuccess(null)
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      })
      if (!res.ok) throw new Error("Gagal menyimpan")
      setSuccess("Pengaturan berhasil disimpan")
    } catch {
      setError("Gagal menyimpan pengaturan")
    }
    setSaving(false)
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="size-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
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
          Pengaturan Bot
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Konfigurasi perilaku dan kepribadian bot WhatsApp Anda.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="size-4 text-blue-600" />
            Konfigurasi Bot
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="botName">Nama Bot</Label>
            <Input
              id="botName"
              value={form.botName}
              onChange={(e) =>
                setForm({ ...form, botName: e.target.value })
              }
              placeholder="Contoh: WaBot AI Assistant"
              className={validation.botName ? "border-red-400" : ""}
            />
            {validation.botName && (
              <p className="text-xs text-red-500">{validation.botName}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="systemPrompt">System Prompt</Label>
            <Textarea
              id="systemPrompt"
              value={form.systemPrompt}
              onChange={(e) =>
                setForm({ ...form, systemPrompt: e.target.value })
              }
              placeholder="Anda adalah asisten AI yang membantu pelanggan dengan pertanyaan seputar produk dan layanan..."
              className={`min-h-48 ${validation.systemPrompt ? "border-red-400" : ""}`}
            />
            {validation.systemPrompt && (
              <p className="text-xs text-red-500">
                {validation.systemPrompt}
              </p>
            )}
            <p className="text-right text-xs text-gray-400">
              {form.systemPrompt.length} karakter
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="welcomeMessage">Pesan Sambutan</Label>
            <Textarea
              id="welcomeMessage"
              value={form.welcomeMessage}
              onChange={(e) =>
                setForm({ ...form, welcomeMessage: e.target.value })
              }
              placeholder="Halo! Ada yang bisa saya bantu?"
              className="min-h-24"
            />
            <p className="text-right text-xs text-gray-400">
              {form.welcomeMessage.length} karakter
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxHistory">
              Riwayat Maksimal ({form.maxHistory} pesan)
            </Label>
            <div className="flex items-center gap-4">
              <input
                type="range"
                id="maxHistory"
                min={1}
                max={500}
                value={form.maxHistory}
                onChange={(e) =>
                  setForm({ ...form, maxHistory: Number(e.target.value) })
                }
                className="h-2 w-full max-w-xs cursor-pointer appearance-none rounded-full bg-gray-200 accent-blue-600"
              />
              <input
                type="number"
                value={form.maxHistory}
                onChange={(e) =>
                  setForm({
                    ...form,
                    maxHistory: Math.max(1, Math.min(500, Number(e.target.value) || 1)),
                  })
                }
                className="h-8 w-20 rounded-lg border border-input bg-transparent px-2 text-sm text-center"
                min={1}
                max={500}
              />
            </div>
            {validation.maxHistory && (
              <p className="text-xs text-red-500">
                {validation.maxHistory}
              </p>
            )}
          </div>

          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-blue-600 text-white hover:bg-blue-700"
          >
            {saving ? (
              <div className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <Save className="size-4" fill="currentColor" />
            )}
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}
