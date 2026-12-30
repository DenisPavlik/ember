import { ProfileInfoModel } from "@/models/ProfileInfo";
import mongoose from "mongoose";

// Without this Next 14 may cache the GET response and never reach the database.
export const dynamic = "force-dynamic";

/**
 * Free MongoDB Atlas clusters pause after 30 days without connections. A Vercel Cron
 * hits this route weekly, so even a few missed runs leave time to spare.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI as string);
    await ProfileInfoModel.findOne().select("_id").lean();
    return Response.json({ ok: true, at: new Date().toISOString() });
  } catch (error) {
    console.error("keep-alive failed", error);
    return Response.json({ ok: false }, { status: 500 });
  }
}
