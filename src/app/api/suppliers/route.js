import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

const COLLECTION = "suppliers";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const db = await getDb();
    const col = db.collection(COLLECTION);
    const doc = await col.findOne({ _id: userId });

    return NextResponse.json({
      supplierSettings: doc
        ? {
            electricitySupplier: doc.electricitySupplier ?? "",
            tvSupplier: doc.tvSupplier ?? "",
            waterSupplier: doc.waterSupplier ?? "",
            waterHeatingSupplier: doc.waterHeatingSupplier ?? "",
            internetSupplier: doc.internetSupplier ?? "",
            phoneSupplier: doc.phoneSupplier ?? "",
            gasSupplier: doc.gasSupplier ?? "",
          }
        : null,
    });
  } catch (err) {
    console.error("suppliers GET error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to load suppliers" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const userId = body?.userId;
    const electricitySupplier = String(body?.electricitySupplier ?? "").trim();
    const tvSupplier = String(body?.tvSupplier ?? "").trim();
    const waterSupplier = String(body?.waterSupplier ?? "").trim();
    const waterHeatingSupplier = String(body?.waterHeatingSupplier ?? "").trim();
    const internetSupplier = String(body?.internetSupplier ?? "").trim();
    const phoneSupplier = String(body?.phoneSupplier ?? "").trim();
    const gasSupplier = String(body?.gasSupplier ?? "").trim();

    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const db = await getDb();
    const col = db.collection(COLLECTION);
    const now = new Date();

    await col.updateOne(
      { _id: userId },
      {
        $set: {
          userId,
          electricitySupplier,
          tvSupplier,
          waterSupplier,
          waterHeatingSupplier,
          internetSupplier,
          phoneSupplier,
          gasSupplier,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("suppliers PUT error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to save suppliers" },
      { status: 500 }
    );
  }
}
