import { NextRequest, NextResponse } from "next/server";
import { Comment } from "@/app/schemas/schemas";
import { connectDB } from "@/app/lib/mongooseConnection";
import { auth } from "@/app/lib/auth";
import mongoose from "mongoose";
import { z } from "zod";

const updateCommentSchema = z
  .object({
    commentId: z.string().refine((value) => mongoose.isValidObjectId(value)),
    newCommentMessage: z.string().trim().min(1).max(2000),
  })
  .strict();

export async function PUT(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) {
    return NextResponse.json(
      { message: "Unauthorized user!" },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid request body." },
      { status: 400 },
    );
  }

  const parsedBody = updateCommentSchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { message: "Invalid request body." },
      { status: 400 },
    );
  }

  try {
   if (mongoose.connection.readyState !== 1) await connectDB();

    const updated = await Comment.findOneAndUpdate(
      { _id: parsedBody.data.commentId, ownerId: session.user.id },
      { commentMessage: parsedBody.data.newCommentMessage },
      { returnDocument: "after", runValidators: true },
    );

    if (!updated) {
      return NextResponse.json(
        { message: "Comment not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { message: "Comment updated successfully" },
      { status: 200 },
    );
  } catch (err: unknown) {
    console.error("Failed to update comment:", err);
    const errMessage =
      err instanceof Error ? err.message : "Unknown server error.";
    return NextResponse.json({ message: errMessage }, { status: 500 });
  }
}