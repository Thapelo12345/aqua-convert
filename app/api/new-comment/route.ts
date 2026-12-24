import { NextRequest, NextResponse } from "next/server";
import { Comment } from "@/app/schemas/schemas";
import { auth } from "@/app/lib/auth";
import { getExpireDate } from "@/app/lib/commentFunction";
import {
  CommentWriteUnavailableError,
  withCommentWriteLock,
} from "@/app/lib/commentWriteLock";

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });

  if (!session)
    return NextResponse.json({ message: "Unauthorized user!." }, { status: 401 });
    
  const userId = session?.user?.id;
  const userName = session!.user?.name;
  let userImage = session!.user?.image;

  if (!userId || !userName) {
    return NextResponse.json(
      { message: "Failed to get user Info!." },
      { status: 500 },
    );
  }

  if (!userImage) userImage = "";

  const createdDate = new Date().toISOString().slice(0, 10);
  const expireDate = getExpireDate(createdDate);

  try {
    const { commentMessage } = await req.json()

    if(!commentMessage) throw new Error("No Comment Message was Recieved!.")

    const newComment = new Comment({
      ownerAvatar: userImage,
      ownerId: userId,
      ownerName: userName,
      createdDate,
      expireDate,
      commentMessage,
    });

    await withCommentWriteLock(userId, () => newComment.save());

    return NextResponse.json(
      {
        message: "Comment posted successfully",
        CloudCommentId: newComment._id,
        ownerAvatar: newComment.ownerAvatar,
        ownerName: newComment.ownerName,
        createdDate: newComment.createdDate,
      },
      { status: 200 },
    );
  } catch (err: unknown) {
    console.error("This is new comment Error:\n", err)
    if (err instanceof CommentWriteUnavailableError)
      return NextResponse.json({ message: err.message }, { status: 409 });
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
