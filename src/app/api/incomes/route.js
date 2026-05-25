import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

const COLLECTION = "incomes";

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

    const incomes = list.map((doc) => ({
      ...doc,
      _id: doc._id.toString(),
    }));

    return NextResponse.json({ incomes });
  } catch (err) {
    console.error("incomes GET error:", err);
    return NextResponse.json({ error: err.message || "Failed to load" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const userId = body?.userId;
    const incomes = body?.incomes;

    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }
    if (!Array.isArray(incomes) || incomes.length === 0) {
      return NextResponse.json({ error: "incomes must be a non-empty array" }, { status: 400 });
    }

    const now = new Date();
    const docs = incomes.map((i) => ({
      userId,
      name: String(i?.name ?? "").trim(),
      amount: Number(i?.amount) || 0,
      incomeType: String(i?.incomeType ?? "").trim(),
      createdAt: now,
    })).filter((d) => d.name || d.amount || d.incomeType);

    if (docs.length === 0) {
      return NextResponse.json({ error: "No valid income rows" }, { status: 400 });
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
    console.error("incomes POST error:", err);
    return NextResponse.json({ error: err.message || "Failed to save" }, { status: 500 });
  }
}
