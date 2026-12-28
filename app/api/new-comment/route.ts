import { NextRequest, NextResponse } from "next/server";
import { Comment } from "@/app/schemas/schemas";
import { auth } from "@/app/lib/auth";
import { getExpireDate } from "@/app/lib/commentFunction";
import {
  CommentWriteUnavailableError,
  withCommentWriteLock,
} from "@/app/lib/commentWriteLock";

class CommentRequestConflictError extends Error {}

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
    const { commentMessage, requestId } = await req.json()

    if (
      typeof commentMessage !== "string" ||
      !commentMessage.trim() ||
      typeof requestId !== "string" ||
      !/^[\da-f]{24}$/i.test(requestId)
    ) {
      return NextResponse.json(
        { message: "Invalid comment request." },
        { status: 400 },
      );
    }

    const savedComment = await withCommentWriteLock(userId, async () => {
      const existingComment = await Comment.findById(requestId);
      if (existingComment) {
        if (
          existingComment.ownerId !== userId ||
          existingComment.commentMessage !== commentMessage
        ) {
          throw new CommentRequestConflictError(
            "The request ID is already associated with another comment.",
          );
        }
        return existingComment;
      }

      const newComment = new Comment({
        _id: requestId,
        ownerAvatar: userImage,
        ownerId: userId,
        ownerName: userName,
        createdDate,
        expireDate,
        commentMessage,
      });

      return newComment.save();
    });

    return NextResponse.json(
      {
        message: "Comment posted successfully",
        CloudCommentId: savedComment._id,
        ownerAvatar: savedComment.ownerAvatar,
        ownerName: savedComment.ownerName,
        createdDate: savedComment.createdDate,
      },
      { status: 200 },
    );
  } catch (err: unknown) {
    console.error("This is new comment Error:\n", err)
    if (err instanceof CommentWriteUnavailableError)
      return NextResponse.json({ message: err.message }, { status: 409 });
    if (err instanceof CommentRequestConflictError)
      return NextResponse.json({ message: err.message }, { status: 409 });
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
