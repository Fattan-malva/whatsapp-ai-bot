import { NextRequest, NextResponse } from "next/server";
import { getTokenFromRequest, verifyToken, unauthorized } from "@/lib/auth-middleware";

export async function GET(request: NextRequest) {
  const token = getTokenFromRequest(request);
  const decoded = token ? verifyToken(token) : null;
  if (!decoded) return unauthorized();

  try {
    const db = require("@/lib/db.service");
    const settings = (await db.query("SELECT * FROM bot_settings WHERE user_id = @userId", { userId: decoded.userId }))[0];
    if (!settings) {
      return NextResponse.json({
        bot_name: "My AI Bot",
        system_prompt: "You are a helpful assistant.",
        welcome_message: "Halo kak! Ada yang bisa kami bantu?",
        max_history: 20,
      });
    }
    return NextResponse.json(settings);
  } catch (error) {
    return NextResponse.json({ error: "Failed to read settings" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const token = getTokenFromRequest(request);
  const decoded = token ? verifyToken(token) : null;
  if (!decoded) return unauthorized();

  try {
    const db = require("@/lib/db.service");
    const body = await request.json();
    const bot_name = body.botName || body.bot_name;
    const system_prompt = body.systemPrompt || body.system_prompt;
    const welcome_message = body.welcomeMessage || body.welcome_message;
    const max_history = body.maxHistoryPerUser || body.max_history;

    const existing = (await db.query("SELECT user_id FROM bot_settings WHERE user_id = @userId", { userId: decoded.userId }))[0];
    if (existing) {
      await db.run(
        "UPDATE bot_settings SET bot_name = @bot_name, system_prompt = @system_prompt, welcome_message = @welcome_message, max_history = @max_history WHERE user_id = @userId",
        { bot_name, system_prompt, welcome_message, max_history, userId: decoded.userId }
      );
    } else {
      await db.run(
        "INSERT INTO bot_settings (user_id, bot_name, system_prompt, welcome_message, max_history) VALUES (@userId, @bot_name, @system_prompt, @welcome_message, @max_history)",
        { userId: decoded.userId, bot_name, system_prompt, welcome_message, max_history }
      );
    }

    return NextResponse.json({ message: "Settings updated successfully" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
