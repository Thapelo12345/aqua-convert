import { NextRequest, NextResponse } from "next/server";
import { Comment } from "@/app/schemas/schemas";
import { connectDB } from "@/app/lib/mongooseConnection";
import { auth } from "@/app/lib/auth";
import { getExpireDate } from "@/app/lib/commentFunction";
import { z } from "zod";

const newCommentSchema = z.object({
  commentMessage: z.string().trim().min(1).max(2000),
}).strict();

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });

  if (!session)
    return NextResponse.json(
      { message: "Unauthorized user!." },
      { status: 401 },
    );

  const userId = session?.user?.id;
  const userName = session!.user?.name;
  let userImage = session!.user?.image;

  if (!userId || !userName) {
    return NextResponse.json(
      { message: "Failed to get user Inputs!." },
      { status: 500 },
    );
  }

  if (!userImage) userImage = "";
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid request body." },
      { status: 400 },
    );
  }

  const parsedBody = newCommentSchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json(
      { message: "Invalid request body." },
      { status: 400 },
    );
  }

  const { commentMessage } = parsedBody.data;
  const createdDate = new Date().toISOString().slice(0, 10);
  const expireDate = getExpireDate(createdDate);

  try {
    await connectDB();

    const newComment = new Comment({
      ownerAvatar: userImage,
      ownerId: userId,
      ownerName: userName,
      createdDate,
      expireDate,
      commentMessage,
    });

    await newComment.save();

    return NextResponse.json(
      {
        message: "Comment posted successfully",
        CloudCommentId: newComment._id,
        createdDate: newComment.createdDate,
        expireDate: newComment.expireDate,
      },
      { status: 200 },
    );
  } catch (err: unknown) {
    console.error("This is new comment Error:\n", err)
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
