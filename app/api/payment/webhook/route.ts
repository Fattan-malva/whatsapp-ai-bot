import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const sig = request.headers.get("stripe-signature") || "";
  try {
    const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY || "sk_test_dummy");
    const paymentService = require("@/lib/payment.service");
    const text = await request.text();
    const event = stripe.webhooks.constructEvent(text, sig, process.env.STRIPE_WEBHOOK_SECRET);
    await paymentService.handleWebhook(event);
    return NextResponse.json({ received: true });
  } catch (error: any) {
    return NextResponse.json({ error: `Webhook error: ${error.message}` }, { status: 400 });
  }
}
