"use client"

import { useState, useEffect } from "react"
import { motion } from "motion/react"
import { Save, Database, Loader } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"

function getToken(): string {
  return document.cookie.replace(
    /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
    "$1"
  )
}

export default function KnowledgePage() {
  const [companyInfo, setCompanyInfo] = useState("")
  const [productInfo, setProductInfo] = useState("")
  const [loading, setLoading] = useState(true)
  const [savingCompany, setSavingCompany] = useState(false)
  const [savingProduct, setSavingProduct] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const token = typeof window !== "undefined" ? getToken() : ""

  useEffect(() => {
    if (!token) return
    fetch("/api/knowledge", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setCompanyInfo(data.companyInfo || data.company_info || "")
        setProductInfo(data.productInfo || data.product_info || "")
      })
      .catch(() => setError("Gagal memuat knowledge base"))
      .finally(() => setLoading(false))
  }, [])

  const save = async (
    key: "company" | "product",
    value: string,
    setSaving: (v: boolean) => void
  ) => {
    setSaving(true)
    setError(null)
    setSuccess(null)
    try {
      const payload: Record<string, string> =
        key === "company"
          ? { companyInfo: value, company_info: value }
          : { productInfo: value, product_info: value }
      const res = await fetch("/api/knowledge", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error("Gagal menyimpan")
      setSuccess(
        `Informasi ${key === "company" ? "Perusahaan" : "Produk"} berhasil disimpan`
      )
    } catch {
      setError(`Gagal menyimpan informasi ${key === "company" ? "Perusahaan" : "Produk"}`)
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
        <h1 className="text-2xl font-semibold text-gray-900">Knowledge Base</h1>
        <p className="mt-1 text-sm text-gray-500">
          Atur informasi yang akan digunakan AI untuk merespon pelanggan.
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
            <Database className="size-4 text-blue-600" />
            Informasi Perusahaan
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="company-info">
              Deskripsi perusahaan, visi, misi, kontak, dan informasi umum
              lainnya
            </Label>
            <Textarea
              id="company-info"
              value={companyInfo}
              onChange={(e) => setCompanyInfo(e.target.value)}
              placeholder="Contoh: WaBot AI adalah platform SaaS yang menyediakan solusi chatbot WhatsApp berbasis AI untuk bisnis di Indonesia..."
              className="min-h-40"
            />
            <p className="text-right text-xs text-gray-400">
              {companyInfo.length} karakter
            </p>
          </div>
          <Button
            onClick={() => save("company", companyInfo, setSavingCompany)}
            disabled={savingCompany}
            className="bg-blue-600 text-white hover:bg-blue-700"
          >
            {savingCompany ? (
              <Loader className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" fill="currentColor" />
            )}
            {savingCompany ? "Menyimpan..." : "Simpan"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="size-4 text-blue-600" />
            Informasi Produk
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="product-info">
              Deskripsi produk/layanan, harga, fitur, dan informasi detail
              lainnya
            </Label>
            <Textarea
              id="product-info"
              value={productInfo}
              onChange={(e) => setProductInfo(e.target.value)}
              placeholder="Contoh: WaBot AI memiliki 3 paket langganan: Gratis (Rp0), Pro (Rp99K/bulan), dan Enterprise (Rp299K/bulan)..."
              className="min-h-40"
            />
            <p className="text-right text-xs text-gray-400">
              {productInfo.length} karakter
            </p>
          </div>
          <Button
            onClick={() => save("product", productInfo, setSavingProduct)}
            disabled={savingProduct}
            className="bg-blue-600 text-white hover:bg-blue-700"
          >
            {savingProduct ? (
              <Loader className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" fill="currentColor" />
            )}
            {savingProduct ? "Menyimpan..." : "Simpan"}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}
