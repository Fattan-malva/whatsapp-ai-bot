"use client"

import { useState, useEffect, useCallback } from "react"
import { motion } from "motion/react"
import {
  Search,
  Trash2,
  ArrowDownRight,
  ArrowUpLeft,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card"

type LogEntry = {
  id: number
  user_name?: string
  user_phone?: string
  message: string
  direction: "incoming" | "outgoing"
  created_at: string
}

type LogsResponse = {
  logs: LogEntry[]
  total: number
  page: number
  totalPages: number
}

function getToken(): string {
  return document.cookie.replace(
    /(?:(?:^|.*;\s*)token\s*=\s*([^;]*).*$)|^.*$/,
    "$1"
  )
}

export default function LogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [clearing, setClearing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const token = typeof window !== "undefined" ? getToken() : ""

  const fetchLogs = useCallback(async (p: number, q: string) => {
    if (!token) return
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({ page: String(p), limit: "50" })
      if (q.trim()) params.set("search", q.trim())
      const res = await fetch(`/api/logs?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data: LogsResponse = await res.json()
      setLogs(data.logs || [])
      setTotal(data.total || 0)
      setTotalPages(data.totalPages || 1)
      setPage(data.page || 1)
    } catch {
      setError("Gagal memuat log")
    }
    setLoading(false)
  }, [token])

  useEffect(() => {
    fetchLogs(page, search)
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    fetchLogs(1, search)
  }

  const goToPage = (p: number) => {
    if (p < 1 || p > totalPages) return
    setPage(p)
    fetchLogs(p, search)
  }

  const handleClear = async () => {
    if (!confirm("Hapus semua log?")) return
    setClearing(true)
    try {
      await fetch("/api/logs/clear", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      })
      setLogs([])
      setTotal(0)
      setTotalPages(1)
      setPage(1)
    } catch {
      setError("Gagal menghapus log")
    }
    setClearing(false)
  }

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Chat Logs</h1>
          <p className="mt-1 text-sm text-gray-500">
            Riwayat percakapan bot dengan pelanggan.
          </p>
        </div>
        <Button
          variant="destructive"
          onClick={handleClear}
          disabled={clearing || logs.length === 0}
        >
          {clearing ? (
            <div className="size-4 animate-spin rounded-full border-2 border-red-600 border-t-transparent" />
          ) : (
            <Trash2 className="size-4" />
          )}
          Hapus Semua
        </Button>
      </div>

      <form onSubmit={handleSearch}>
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pesan atau pengguna..."
            className="pl-9"
          />
        </div>
      </form>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="size-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
            </div>
          ) : logs.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <p className="text-sm text-gray-400">
                Belum ada log percakapan.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Pengguna</TableHead>
                  <TableHead>Telepon</TableHead>
                  <TableHead>Pesan</TableHead>
                  <TableHead>Arah</TableHead>
                  <TableHead>Waktu</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-medium text-gray-900">
                      {log.user_name || "-"}
                    </TableCell>
                    <TableCell className="text-gray-500">
                      {log.user_phone || "-"}
                    </TableCell>
                    <TableCell className="max-w-xs truncate text-gray-600">
                      {log.message}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          log.direction === "incoming"
                            ? "secondary"
                            : "default"
                        }
                        className={
                          log.direction === "incoming"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-green-50 text-green-700"
                        }
                      >
                        {log.direction === "incoming" ? (
                          <ArrowDownRight className="mr-1 size-3" />
                        ) : (
                          <ArrowUpLeft className="mr-1 size-3" />
                        )}
                        {log.direction === "incoming" ? "Masuk" : "Keluar"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-gray-500">
                      {formatDate(log.created_at)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
        {totalPages > 1 && (
          <CardFooter className="flex items-center justify-between border-t px-4 py-3">
            <p className="text-xs text-gray-500">
              {total} total log — Halaman {page} dari {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => goToPage(page - 1)}
                disabled={page <= 1}
              >
                <ChevronLeft className="size-4" />
              </Button>
              <span className="text-xs text-gray-600 tabular-nums">
                {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => goToPage(page + 1)}
                disabled={page >= totalPages}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </CardFooter>
        )}
      </Card>
    </motion.div>
  )
}
