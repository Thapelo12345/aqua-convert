import { NextResponse, NextRequest } from "next/server";
import { User } from "@/app/schemas/schemas";
import { connectDB } from "@/app/lib/mongooseConnection";
import { auth } from "@/app/lib/auth";
import mongoose from "mongoose"

export async function DELETE(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  const  id  = session?.user?.id

  try {
    if (!id) {
      return NextResponse.json({ message: "Unauthorized user" }, { status: 401 });
    }

    if (mongoose.connection.readyState !== 1) await connectDB();
    
    const user = await User.findByIdAndUpdate(
      id,
      { $set: { historyItems: [] } },
      { returnDocument: "after" },
    );

    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    return NextResponse.json({ message: "History cleared successfully." });
  } catch (error: unknown) {
    console.error("Failed to clear history:", error);
    return NextResponse.json(
      { message: "Failed to clear history." },
      { status: 500 },
    );
  }
}