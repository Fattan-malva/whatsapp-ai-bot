import { NextRequest, NextResponse } from "next/server";
import { getTokenFromRequest, verifyToken, unauthorized } from "@/lib/auth-middleware";

export async function GET(request: NextRequest) {
  const token = getTokenFromRequest(request);
  const decoded = token ? verifyToken(token) : null;
  if (!decoded) return unauthorized();

  try {
    const paymentService = require("@/lib/payment.service");
    const result = await paymentService.getPortalSession(decoded.userId);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
