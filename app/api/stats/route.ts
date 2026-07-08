import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const db = require("@/lib/db.service");
    const totalUsers = (await db.query("SELECT COUNT(*) as count FROM users"))[0]?.count || 0;
    const totalMessages = (await db.query("SELECT COUNT(*) as count FROM messages_log"))[0]?.count || 0;
    const totalActiveWA = (await db.query("SELECT COUNT(*) as count FROM whatsapp_sessions WHERE status = @status", { status: "connected" }))[0]?.count || 0;

    return NextResponse.json({ totalUsers, totalMessages, totalActiveWA });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
