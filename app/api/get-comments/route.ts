import { NextResponse, NextRequest } from "next/server";
import { connectDB } from "@/app/lib/mongooseConnection";
import { Comment } from "@/app/schemas/schemas";
import mongoose from "mongoose"

export async function GET(req: NextRequest ) {

  try {
    if (mongoose.connection.readyState !== 1) await connectDB();

    const page = Number(req.nextUrl.searchParams.get("page"))
    const numberOfComments = await Comment.countDocuments()
  
    if(numberOfComments === 0)
      return NextResponse.json({message: "No cloud Comments!."}, {status: 200})

    const allComments = await Comment.find()
    .sort({ createdDate: -1, _id: -1 })
    .skip((page - 1) * 4)
    .limit(4)

    if(!allComments) throw new Error("No Comments FOUND!,")

    return NextResponse.json({
      message: "Comments recieved successfully!.",
      comments: allComments,
      totalComments: numberOfComments
      }, 
      { status: 200})

  } catch (err: unknown) {
    console.error("Failed to get comments:", err);
    return NextResponse.json(
      { message: "Failed to get comments." },
      { status: 500 },
    );
  }
}
