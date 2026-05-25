import { NextResponse } from "next/server";
import { verifyIdToken } from "@/lib/firebase-admin";
import { getDb } from "@/lib/mongodb";

export async function POST(request) {
  try {
    const body = await request.json();
    const idToken = body?.idToken;

    let uid, email, displayName, photoURL;

    const decoded = idToken ? await verifyIdToken(idToken) : null;
    if (decoded) {
      uid = decoded.uid;
      email = decoded.email ?? null;
      displayName = decoded.name ?? decoded.email ?? null;
      photoURL = decoded.picture ?? null;
    } else {
      // Firebase Admin not configured: accept client-provided user info (dev/local only)
      uid = body?.uid;
      email = body?.email ?? null;
      displayName = body?.displayName ?? body?.email ?? null;
      photoURL = body?.photoURL ?? null;
      if (!uid || typeof uid !== "string") {
        return NextResponse.json(
          { error: "Missing idToken (or Firebase Admin env) and valid uid" },
          { status: 400 }
        );
      }
    }

    const db = await getDb();
    const users = db.collection("users");
    const now = new Date();

    await users.updateOne(
      { _id: uid },
      {
        $set: {
          email,
          displayName,
          photoURL,
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
          onboardingPopupSeen: false,
        },
      },
      { upsert: true }
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("users/sync error:", err);
    if (err.code === "auth/argument-error" || err.code?.startsWith("auth/")) {
      return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err.message || "Sync failed" },
      { status: 500 }
    );
  }
}
