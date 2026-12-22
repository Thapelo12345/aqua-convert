import { NextRequest, NextResponse } from "next/server";
import { User } from "@/app/schemas/schemas";
import { auth } from "@/app/lib/auth";
import { connectDB } from "@/app/lib/mongooseConnection";
import mongoose from "mongoose"

export async function GET(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  const id = session?.user?.id;

  if (!id) {
    return NextResponse.json({ message: "No User Id Found!." }, { status: 401 });
  }

  try {
    
    if (mongoose.connection.readyState !== 1) await connectDB();

    const user = await User.findByIdAndUpdate(
      id,
      [
        {
          $set: {
            historyItems: { $ifNull: ["$historyItems", []] },
            image: { $ifNull: ["$image", ""] },
          },
        },
      ],
      { new: true, updatePipeline: true },
    ).select("name email image historyItems -_id");

    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    return NextResponse.json(
      {
        message: "Use data was Successfully FOUND!.",
        data: {
          userId: id,
          name: user.name,
          email: user.email,
          image: user.image,
          historyItems: user.historyItems,
        },
      },
      { status: 200 },
    );
  } catch (err: unknown) {

    console.error("Get User Date Error:\n", err)
    return NextResponse.json({ message: "Internal Server Error!." }, { status: 500 });
  }
}
