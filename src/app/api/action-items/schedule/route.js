import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

export async function POST(request) {
  try {
    const body = await request.json();
    const userId = body?.userId;
    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const db = await getDb();
    const items = await db
      .collection("actionItems")
      .find({ userId })
      .sort({ createdAt: -1 })
      .toArray();

    const actionItemTexts = items.map((doc) => doc.text?.trim()).filter(Boolean);

    if (actionItemTexts.length === 0) {
      return NextResponse.json({
        schedule: "אין פריטי פעולה שמורים. הוסף פריטים בצד ימין ואז בנה לוח זמנים.",
      });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        schedule: "שירות לוח הזמנים לא זמין כרגע. נסה שוב מאוחר יותר.",
        reason:
          "לא הוגדר מפתח API של OpenAI (OPENAI_API_KEY) בסביבת השרת. בעל האתר צריך להגדיר את המשתנה בסביבה (למשל ב-.env.local) כדי שהשירות יעבוד.",
      });
    }

    const prompt = [
      "אתה עוזר לניהול עצמי. המשתמש נתן לך רשימת משימות/פריטי פעולה.",
      "עליך: (1) למיין ולעדכן את הרשימה לפי עדיפות (דחוף וחשוב קודם).",
      "(2) ליצור לוח זמנים ישים (למשל לפי ימים או שבוע) שמפזר את המשימות בצורה הגיונית.",
      "החזר את התשובה בעברית בלבד. השתמש במשפטים קצרים וברורים. אפשר להשתמש במספרים וברשימות.",
      "אל תשתמש ב-Markdown (ללא כותרות עם #).",
      "רשימת פריטי הפעולה של המשתמש:",
      JSON.stringify(actionItemTexts),
    ].join("\n");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const openaiRes = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        temperature: 0.3,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: controller.signal,
    }).finally(() => clearTimeout(timeout));

    if (!openaiRes.ok) {
      const errText = await openaiRes.text();
      console.error("action-items schedule OpenAI error:", openaiRes.status, errText);
      return NextResponse.json({
        schedule: "שגיאה ביצירת לוח הזמנים. נסה שוב מאוחר יותר.",
      });
    }

    const data = await openaiRes.json();
    const schedule =
      data?.choices?.[0]?.message?.content?.trim() ||
      "לא התקבלה תשובה. נסה שוב.";

    return NextResponse.json({ schedule });
  } catch (err) {
    console.error("action-items schedule error:", err);
    return NextResponse.json(
      { schedule: "שגיאה ביצירת לוח הזמנים. נסה שוב מאוחר יותר." },
      { status: 200 }
    );
  }
}
