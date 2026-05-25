import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

const COLLECTION = "creditCardExpenses";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const db = await getDb();
    const col = db.collection(COLLECTION);
    const docs = await col.find({ userId }).sort({ monthKey: -1 }).toArray();

    const items = docs.map((doc) => ({
      ...doc,
      _id: doc._id.toString(),
    }));

    return NextResponse.json({ items });
  } catch (err) {
    console.error("credit-cards GET error:", err);
    return NextResponse.json({ error: err.message || "Failed to load" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const userId = body?.userId;
    const items = body?.items;

    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }
    if (!Array.isArray(items) || items.length !== 3) {
      return NextResponse.json(
        { error: "items must include exactly 3 months" },
        { status: 400 }
      );
    }

    const now = new Date();
    const operations = items.map((item) => {
      const monthKey = String(item?.monthKey ?? "").trim();
      const monthLabel = String(item?.monthLabel ?? "").trim();
      const amount = Number(item?.amount) || 0;

      if (!monthKey) throw new Error("Missing monthKey");

      return {
        updateOne: {
          filter: { userId, monthKey },
          update: {
            $set: {
              userId,
              monthKey,
              monthLabel,
              amount,
              updatedAt: now,
            },
            $setOnInsert: { createdAt: now },
          },
          upsert: true,
        },
      };
    });

    const db = await getDb();
    const col = db.collection(COLLECTION);
    await col.bulkWrite(operations);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("credit-cards PUT error:", err);
    return NextResponse.json({ error: err.message || "Failed to save" }, { status: 500 });
  }
}
