import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const db = await getDb();
    const user = await db.collection("users").findOne(
      { _id: userId },
      { projection: { familyMembersCount: 1, phone: 1 } }
    );

    return NextResponse.json({
      familyMembersCount: user?.familyMembersCount ?? null,
      phone: user?.phone ?? "",
    });
  } catch (err) {
    console.error("users/profile GET error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to load profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const userId = body?.userId;
    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const familyMembersCount =
      body.familyMembersCount === undefined || body.familyMembersCount === ""
        ? null
        : Number(body.familyMembersCount);
    const phone = body.phone !== undefined ? String(body.phone).trim() : undefined;

    const updates = { updatedAt: new Date() };
    if (familyMembersCount !== undefined) {
      updates.familyMembersCount =
        familyMembersCount === null || Number.isNaN(familyMembersCount)
          ? null
          : Math.max(0, Math.floor(familyMembersCount));
    }
    if (phone !== undefined) updates.phone = phone;

    const db = await getDb();
    const result = await db.collection("users").updateOne(
      { _id: userId },
      { $set: updates }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("users/profile PATCH error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to update profile" },
      { status: 500 }
    );
  }
}
