import { NextRequest, NextResponse } from "next/server";
import { getTokenFromRequest, verifyToken, unauthorized } from "@/lib/auth-middleware";

export async function POST(request: NextRequest) {
  const token = getTokenFromRequest(request);
  const decoded = token ? verifyToken(token) : null;
  if (!decoded) return unauthorized();

  try {
    const db = require("@/lib/db.service");
    await db.run("DELETE FROM messages_log WHERE user_id = @userId", { userId: decoded.userId });
    return NextResponse.json({ message: "All logs cleared successfully" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to clear logs" }, { status: 500 });
  }
}
