import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/mongooseConnection";
import { Comment } from "@/app/schemas/schemas";

export async function GET() {
  try {
    await connectDB();

    // TODO: i have to find a way to get all the comments insteady of getting all the comments
    const allComments = await Comment.find()
    .sort({ createdDate: -1, _id: -1 })
    .limit(12)
    .lean();

    if(!allComments) throw new Error("No Comments Found!.")

    return NextResponse.json({
      message: "Recived all Comments Successfully",
      data: allComments,
    }, {status: 200});

  } catch (err: unknown) {
    console.error("Failed to get comments:", err);
    return NextResponse.json(
      { message: "Failed to get comments." },
      { status: 500 },
    );
  }
}
