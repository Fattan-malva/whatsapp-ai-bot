import { NextRequest, NextResponse } from "next/server";
import { getTokenFromRequest, verifyToken, unauthorized } from "@/lib/auth-middleware";

export async function GET(request: NextRequest) {
  const token = getTokenFromRequest(request);
  const decoded = token ? verifyToken(token) : null;
  if (!decoded) return unauthorized();

  try {
    const db = require("@/lib/db.service");
    const user = (await db.query("SELECT id, email, subscription_plan, created_at FROM users WHERE id = @userId", { userId: decoded.userId }))[0];
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({
      id: user.id,
      email: user.email,
      plan: user.subscription_plan,
      created_at: user.created_at,
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch profile" }, { status: 500 });
  }
}
