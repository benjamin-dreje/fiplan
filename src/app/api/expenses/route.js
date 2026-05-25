import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

const COLLECTION = "fixedExpenses";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const db = await getDb();
    const col = db.collection(COLLECTION);
    const list = await col
      .find({ userId })
      .sort({ createdAt: -1 })
      .toArray();

    const expenses = list.map((doc) => ({
      ...doc,
      _id: doc._id.toString(),
    }));

    return NextResponse.json({ expenses });
  } catch (err) {
    console.error("expenses GET error:", err);
    return NextResponse.json({ error: err.message || "Failed to load" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const userId = body?.userId;
    const expenses = body?.expenses;

    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }
    if (!Array.isArray(expenses) || expenses.length === 0) {
      return NextResponse.json({ error: "expenses must be a non-empty array" }, { status: 400 });
    }

    const now = new Date();
    const docs = expenses.map((e) => ({
      userId,
      name: String(e?.name ?? "").trim(),
      amount: Number(e?.amount) || 0,
      expenseType: String(e?.expenseType ?? "").trim(),
      createdAt: now,
    })).filter((d) => d.name || d.amount || d.expenseType);

    if (docs.length === 0) {
      return NextResponse.json({ error: "No valid expense rows" }, { status: 400 });
    }

    const db = await getDb();
    const col = db.collection(COLLECTION);
    const result = await col.insertMany(docs);

    return NextResponse.json({
      ok: true,
      inserted: result.insertedCount,
      ids: Object.values(result.insertedIds).map((id) => id.toString()),
    });
  } catch (err) {
    console.error("expenses POST error:", err);
    return NextResponse.json({ error: err.message || "Failed to save" }, { status: 500 });
  }
}
