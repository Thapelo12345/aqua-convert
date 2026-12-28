import { User } from "@/app/schemas/schemas";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongooseConnection";
import mongoose from "mongoose";

export async function POST(req: NextRequest) {

  const session = await auth.api.getSession({ headers: req.headers });
  const userId = session?.user?.id;

  if (!userId) {
    return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
  }

  try {
    
    const { newHistoryItems } = await req.json();
    
    if (mongoose.connection.readyState !== 1) await connectDB();

    const updatedRecord = await User.findByIdAndUpdate(
    userId,
    {$push: {historyItems: { $each: newHistoryItems, $slice: -200 }}},
    { returnDocument: "after", runValidators: true },
    );

    if (!updatedRecord) {
      return NextResponse.json(
        { message: "Record not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ message: "history uploaded successfull" }, { status: 200 });
  } catch (err: unknown) {
    console.error("add-DocHistory failed", err);
    return NextResponse.json(
      { message: "Failed to save history." },
      { status: 500 },
    );
  }
}
