import { NextRequest, NextResponse } from "next/server";
import { getTokenFromRequest, verifyToken, unauthorized } from "@/lib/auth-middleware";

export async function GET(request: NextRequest) {
  const token = getTokenFromRequest(request);
  const decoded = token ? verifyToken(token) : null;
  if (!decoded) return unauthorized();

  try {
    const db = require("@/lib/db.service");
    const company = (await db.query("SELECT content FROM knowledge_base WHERE user_id = @userId AND doc_type = @doc_type", { userId: decoded.userId, doc_type: "company" }))[0];
    const product = (await db.query("SELECT content FROM knowledge_base WHERE user_id = @userId AND doc_type = @doc_type", { userId: decoded.userId, doc_type: "product" }))[0];
    return NextResponse.json({
      company: company?.content || "",
      product: product?.content || "",
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to read knowledge base" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const token = getTokenFromRequest(request);
  const decoded = token ? verifyToken(token) : null;
  if (!decoded) return unauthorized();

  try {
    const db = require("@/lib/db.service");
    const { company, product } = await request.json();

    const existingCompany = (await db.query("SELECT id FROM knowledge_base WHERE user_id = @userId AND doc_type = @doc_type", { userId: decoded.userId, doc_type: "company" }))[0];
    if (existingCompany) {
      await db.run("UPDATE knowledge_base SET content = @content WHERE id = @id", { content: company, id: existingCompany.id });
    } else {
      await db.run("INSERT INTO knowledge_base (user_id, doc_type, content) VALUES (@userId, @doc_type, @content)", { userId: decoded.userId, doc_type: "company", content: company });
    }

    const existingProduct = (await db.query("SELECT id FROM knowledge_base WHERE user_id = @userId AND doc_type = @doc_type", { userId: decoded.userId, doc_type: "product" }))[0];
    if (existingProduct) {
      await db.run("UPDATE knowledge_base SET content = @content WHERE id = @id", { content: product, id: existingProduct.id });
    } else {
      await db.run("INSERT INTO knowledge_base (user_id, doc_type, content) VALUES (@userId, @doc_type, @content)", { userId: decoded.userId, doc_type: "product", content: product });
    }

    return NextResponse.json({ message: "Knowledge base updated successfully" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to update knowledge base" }, { status: 500 });
  }
}
