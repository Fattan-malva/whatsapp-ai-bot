import { NextRequest, NextResponse } from "next/server";
import { getTokenFromRequest, verifyToken, unauthorized } from "@/lib/auth-middleware";

export async function POST(request: NextRequest) {
  const token = getTokenFromRequest(request);
  const decoded = token ? verifyToken(token) : null;
  if (!decoded) return unauthorized();

  try {
    const whatsappService = require("@/lib/whatsapp.service");
    const result = await whatsappService.disconnect(decoded.userId);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
