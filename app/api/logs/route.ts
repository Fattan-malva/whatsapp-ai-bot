import { NextRequest, NextResponse } from "next/server";
import { getTokenFromRequest, verifyToken, unauthorized } from "@/lib/auth-middleware";

export async function GET(request: NextRequest) {
  const token = getTokenFromRequest(request);
  const decoded = token ? verifyToken(token) : null;
  if (!decoded) return unauthorized();

  try {
    const db = require("@/lib/db.service");
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");

    const whereClauses = ["user_id = @userId"];
    const params: Record<string, any> = { userId: decoded.userId };

    if (search) {
      whereClauses.push("(sender_number LIKE @search OR content LIKE @search2)");
      params.search = `%${search}%`;
      params.search2 = `%${search}%`;
    }

    const offset = (page - 1) * limit;
    const where = whereClauses.join(" AND ");

    const totalResult = await db.query(`SELECT COUNT(*) as count FROM messages_log WHERE ${where}`, params);
    const total = totalResult[0]?.count || 0;

    params.limitValue = limit;
    params.offsetValue = offset;

    const rows = await db.query(
      `SELECT id, sender_number, msg_role, content, created_at FROM messages_log WHERE ${where} ORDER BY created_at DESC OFFSET @offsetValue ROWS FETCH NEXT @limitValue ROWS ONLY`,
      params
    );

    const logs = rows.map((row: any) => ({
      id: row.id,
      userName: row.sender_number || "Unknown",
      phoneNumber: row.sender_number,
      message: row.content,
      direction: row.msg_role === "assistant" ? "outgoing" : "incoming",
      timestamp: row.created_at,
    }));

    return NextResponse.json({ logs, total, page, limit });
  } catch (error) {
    console.error("Failed to fetch logs:", error);
    return NextResponse.json({ error: "Failed to fetch logs" }, { status: 500 });
  }
}
