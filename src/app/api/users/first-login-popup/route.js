import { NextResponse } from "next/server";
import { verifyIdToken } from "@/lib/firebase-admin";
import { getDb } from "@/lib/mongodb";

export async function POST(request) {
  try {
    const body = await request.json();
    const idToken = body?.idToken;

    let uid;
    const decoded = idToken ? await verifyIdToken(idToken) : null;
    if (decoded) {
      uid = decoded.uid;
    } else {
      uid = body?.uid;
      if (!uid || typeof uid !== "string") {
        return NextResponse.json(
          { error: "Missing idToken (or Firebase Admin env) and valid uid" },
          { status: 400 }
        );
      }
    }

    const db = await getDb();
    const users = db.collection("users");
    const user = await users.findOne(
      { _id: uid },
      { projection: { onboardingPopupSeen: 1 } }
    );

    if (user?.onboardingPopupSeen) {
      return NextResponse.json({ show: false });
    }

    const now = new Date();
    await users.updateOne(
      { _id: uid },
      {
        $set: {
          onboardingPopupSeen: true,
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true }
    );

    return NextResponse.json({ show: true });
  } catch (err) {
    console.error("users/first-login-popup error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to evaluate popup state" },
      { status: 500 }
    );
  }
}
