import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";
const RECOMMENDATIONS_COLLECTION = "aiRecommendations";

function buildFallback(snapshot) {
  if (snapshot.net < 0) {
    return "המלצה: כרגע יש גירעון חודשי. צמצם לפחות 10% מההוצאות הקבועות או הגדל הכנסה קבועה כדי לעבור לתזרים חיובי כבר בחודש הבא.";
  }
  return "המלצה: יש תזרים חיובי. הקצה לפחות 20% מהיתרה החודשית לחיסכון/קרן חירום לפני הגדלת הוצאות חדשות.";
}

function latestTimestamp(docs) {
  return docs.reduce((latest, doc) => {
    const raw = doc?.updatedAt || doc?.createdAt;
    if (!raw) return latest;
    const ts = new Date(raw).getTime();
    if (!Number.isFinite(ts)) return latest;
    return Math.max(latest, ts);
  }, 0);
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const db = await getDb();
    const [user, incomes, expenses, creditCards, suppliers] = await Promise.all(
      [
        db.collection("users").findOne({ _id: userId }),
        db.collection("incomes").find({ userId }).toArray(),
        db.collection("fixedExpenses").find({ userId }).toArray(),
        db.collection("creditCardExpenses").find({ userId }).toArray(),
        db.collection("suppliers").findOne({ _id: userId }),
      ],
    );

    const incomesTotal = incomes.reduce(
      (sum, i) => sum + (Number(i.amount) || 0),
      0,
    );
    const fixedExpensesTotal = expenses.reduce(
      (sum, e) => sum + (Number(e.amount) || 0),
      0,
    );
    const avgCreditCards =
      creditCards.length > 0
        ? creditCards.reduce((sum, c) => sum + (Number(c.amount) || 0), 0) /
          creditCards.length
        : 0;
    const net = incomesTotal - fixedExpensesTotal - avgCreditCards;

    const snapshot = {
      userName: user?.displayName ?? null,
      incomesCount: incomes.length,
      expensesCount: expenses.length,
      creditCardMonthsCount: creditCards.length,
      selectedSuppliers: {
        electricitySupplier: suppliers?.electricitySupplier ?? null,
        tvSupplier: suppliers?.tvSupplier ?? null,
        waterSupplier: suppliers?.waterSupplier ?? null,
        waterHeatingSupplier: suppliers?.waterHeatingSupplier ?? null,
        internetSupplier: suppliers?.internetSupplier ?? null,
        phoneSupplier: suppliers?.phoneSupplier ?? null,
        gasSupplier: suppliers?.gasSupplier ?? null,
      },
      incomesTotal,
      fixedExpensesTotal,
      avgCreditCards,
      net,
    };

    // Only refresh recommendation when financial data/profile changed.
    const signature = JSON.stringify({
      userId,
      userUpdatedAt: user?.updatedAt ? new Date(user.updatedAt).getTime() : 0,
      incomesUpdatedAt: latestTimestamp(incomes),
      expensesUpdatedAt: latestTimestamp(expenses),
      creditCardsUpdatedAt: latestTimestamp(creditCards),
      suppliersUpdatedAt: suppliers?.updatedAt
        ? new Date(suppliers.updatedAt).getTime()
        : 0,
      incomesCount: snapshot.incomesCount,
      expensesCount: snapshot.expensesCount,
      creditCardMonthsCount: snapshot.creditCardMonthsCount,
      selectedSuppliers: snapshot.selectedSuppliers,
      incomesTotal: snapshot.incomesTotal,
      fixedExpensesTotal: snapshot.fixedExpensesTotal,
      avgCreditCards: snapshot.avgCreditCards,
      net: snapshot.net,
    });

    const recCol = db.collection(RECOMMENDATIONS_COLLECTION);
    const existing = await recCol.findOne({ userId });
    if (existing?.signature === signature && existing?.recommendation) {
      return NextResponse.json({
        recommendation: existing.recommendation,
        source: "cache",
      });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        recommendation: buildFallback(snapshot),
        source: "fallback",
      });
    }

    const prompt = [
      "אתה יועץ פיננסי אישי למשפחה בישראל.",
      "החזר עד שתי המלצות בלבד בעברית, קצרה, ממוקדת וישימה (עד 3 משפטים).",
      "המלצה צריכה להתחשב בכל המידע שיש: הכנסות, הוצאות קבועות, ממוצע אשראי, תזרים חודשי וגם ספקים שנבחרו.",
      "אם יש גירעון - תן צעד קונקרטי לקיצוץ הוצאות/שיפור תזרים. אם יש עודף - תן צעד קונקרטי לחיסכון/השקעה.",
      "נסה ליצור הקשרים ודפוסים בין הוצאות לספקים שנבחרו, ובין מגמות בהוצאות אשראי",
      "נסה לחשוב על איחוד ספקים שיכולים להיות אחד ולאחד את ההוצאות ביניהם",
      "הימנע ממספר המלצות, כותרות, או Markdown.",
      "התבסס על הנתונים הבאים:",
      JSON.stringify(snapshot),
    ].join("\n");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const openaiRes = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        temperature: 0.4,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: controller.signal,
    }).finally(() => clearTimeout(timeout));

    if (!openaiRes.ok) {
      const errorData = await openaiRes.json().catch(() => ({}));
      console.log(
        "🚨 OpenAI API Error Details:",
        JSON.stringify(errorData, null, 2),
      );

      return NextResponse.json({
        recommendation: buildFallback(snapshot),
        source: "fallback",
      });
    }

    const data = await openaiRes.json();
    const recommendation =
      data?.choices?.[0]?.message?.content?.trim() || buildFallback(snapshot);

    await recCol.updateOne(
      { userId },
      {
        $set: {
          userId,
          signature,
          recommendation,
          model: "gpt-4o-mini",
          updatedAt: new Date(),
        },
      },
      { upsert: true },
    );

    return NextResponse.json({ recommendation, source: "openai" });
  } catch (err) {
    console.error("recommendation GET error:", err);
    return NextResponse.json(
      {
        recommendation:
          "המלצה: עקוב מדי חודש אחרי היחס בין הכנסות להוצאות ונסה לשמור לפחות 10%-20% לחיסכון קבוע.",
        source: "fallback",
      },
      { status: 200 },
    );
  }
}
