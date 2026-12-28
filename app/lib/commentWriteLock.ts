import { randomUUID } from "node:crypto";
import { ObjectId } from "mongodb";
import type { Document } from "mongodb";
import mongoose from "mongoose";
import { connectDB } from "./mongooseConnection";

const LOCK_TIMEOUT_MS = 5000;
const LOCK_POLL_INTERVAL_MS = 50;

type AuthUserDocument = Omit<Document, "_id"> & {
  _id: string | ObjectId;
  commentWriteLock?: string;
  commentDeletionPending?: boolean;
};

function getUserIdFilter(userId: string) {
  const ids: (string | ObjectId)[] = [userId];
  if (/^[\da-f]{24}$/i.test(userId)) ids.push(new ObjectId(userId));
  return { _id: { $in: ids } };
}

function getUserCollection() {
  const db = mongoose.connection.db;
  if (!db) throw new Error("Database connection is unavailable.");
  return db.collection<AuthUserDocument>("user");
}

function waitForLock(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, LOCK_POLL_INTERVAL_MS));
}

export class CommentWriteUnavailableError extends Error {}

export async function withCommentWriteLock<T>(
  userId: string,
  writeComment: () => Promise<T>,
): Promise<T> {
  if (mongoose.connection.readyState !== 1) await connectDB();

  const users = getUserCollection();
  const lockId = randomUUID();
  const deadline = Date.now() + LOCK_TIMEOUT_MS;

  while (Date.now() < deadline) {
    const result = await users.updateOne(
      {
        ...getUserIdFilter(userId),
        commentWriteLock: { $exists: false },
        commentDeletionPending: { $ne: true },
      },
      { $set: { commentWriteLock: lockId } },
    );

    if (result.matchedCount === 1) {
      try {
        return await writeComment();
      } finally {
        const released = await users.updateOne(
          { ...getUserIdFilter(userId), commentWriteLock: lockId },
          { $unset: { commentWriteLock: "" } },
        );
        if (released.matchedCount !== 1)
          throw new Error("Failed to release comment write lock.");
      }
    }

    const user = await users.findOne(
      getUserIdFilter(userId),
      { projection: { commentWriteLock: 1, commentDeletionPending: 1 } },
    );
    if (!user || user.commentDeletionPending === true)
      throw new CommentWriteUnavailableError(
        "The account is being deleted or is no longer available.",
      );

    await waitForLock();
  }

  throw new CommentWriteUnavailableError(
    "Comment operations are busy. Please try again.",
  );
}

export async function blockCommentWritesForDeletion(
  userId: string,
): Promise<void> {
  if (mongoose.connection.readyState !== 1) await connectDB();

  const users = getUserCollection();
  const deadline = Date.now() + LOCK_TIMEOUT_MS;

  while (Date.now() < deadline) {
    const result = await users.updateOne(
      {
        ...getUserIdFilter(userId),
        commentWriteLock: { $exists: false },
        commentDeletionPending: { $ne: true },
      },
      { $set: { commentDeletionPending: true } },
    );

    if (result.matchedCount === 1) return;

    const user = await users.findOne(
      getUserIdFilter(userId),
      { projection: { commentWriteLock: 1, commentDeletionPending: 1 } },
    );
    if (!user) return;
    if (user.commentDeletionPending === true && !user.commentWriteLock) return;

    await waitForLock();
  }

  throw new Error(
    "Could not safely delete the account while a comment is being created. Please try again.",
  );
}
