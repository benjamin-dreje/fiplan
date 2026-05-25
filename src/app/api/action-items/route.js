import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

const COLLECTION = "actionItems";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const db = await getDb();
    const list = await db
      .collection(COLLECTION)
      .find({ userId })
      .sort({ createdAt: -1 })
      .toArray();

    const actionItems = list.map((doc) => ({
      _id: doc._id.toString(),
      text: doc.text ?? "",
      createdAt: doc.createdAt?.toISOString?.() ?? null,
    }));

    return NextResponse.json({ actionItems });
  } catch (err) {
    console.error("action-items GET error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to load action items" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const userId = body?.userId;
    const text = String(body?.text ?? "").trim();

    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }
    if (!text) {
      return NextResponse.json({ error: "text is required" }, { status: 400 });
    }

    const now = new Date();
    const doc = {
      userId,
      text,
      createdAt: now,
    };

    const db = await getDb();
    const result = await db.collection(COLLECTION).insertOne(doc);

    return NextResponse.json({
      ok: true,
      id: result.insertedId.toString(),
      actionItem: {
        _id: result.insertedId.toString(),
        text: doc.text,
        createdAt: doc.createdAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("action-items POST error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to save action item" },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const userId = searchParams.get("userId");
    if (!id || !userId) {
      return NextResponse.json({ error: "Missing id or userId" }, { status: 400 });
    }

    const db = await getDb();
    const result = await db.collection(COLLECTION).deleteOne({
      _id: new ObjectId(id),
      userId,
    });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("action-items DELETE error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to delete" },
      { status: 500 }
    );
  }
}
