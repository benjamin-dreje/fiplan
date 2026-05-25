import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

const COLLECTION = "incomes";

export async function PATCH(request, context) {
  try {
    const params = await context.params;
    const id = params?.id;
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    let objectId;
    try {
      objectId = new ObjectId(id);
    } catch {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    const body = await request.json();
    const userId = body?.userId;
    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const updates = {};
    if (body.name !== undefined) updates.name = String(body.name).trim();
    if (body.amount !== undefined) updates.amount = Number(body.amount) || 0;
    if (body.incomeType !== undefined) updates.incomeType = String(body.incomeType).trim();
    updates.updatedAt = new Date();

    const db = await getDb();
    const col = db.collection(COLLECTION);
    const result = await col.findOneAndUpdate(
      { _id: objectId, userId },
      { $set: updates },
      { returnDocument: "after" }
    );

    if (!result) {
      return NextResponse.json({ error: "Not found or access denied" }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      income: {
        _id: result._id.toString(),
        name: result.name,
        amount: result.amount,
        incomeType: result.incomeType,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
      },
    });
  } catch (err) {
    console.error("incomes PATCH error:", err);
    return NextResponse.json({ error: err.message || "Failed to update" }, { status: 500 });
  }
}
