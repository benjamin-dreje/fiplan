import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export async function GET() {
  try {
    const db = await getDb();
    const list = await db
      .collection("users")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    const users = list.map((doc) => ({
      _id: doc._id.toString(),
      email: doc.email ?? "",
      displayName: doc.displayName ?? "",
      createdAt: doc.createdAt?.toISOString?.() ?? null,
      updatedAt: doc.updatedAt?.toISOString?.() ?? null,
      familyMembersCount: doc.familyMembersCount ?? null,
      phone: doc.phone ?? "",
    }));

    return NextResponse.json({ users });
  } catch (err) {
    console.error("admin/users GET error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to load users" },
      { status: 500 }
    );
  }
}
