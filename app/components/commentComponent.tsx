"use client";
import { TrashIcon, PencilIcon } from "@heroicons/react/24/solid";
import { useState, useRef } from "react";
import Image from "next/image";
import { userStore } from "../stateManagement/userState";
import { authClient } from "../lib/auth-client";
import SmallerLoader from "./smallerLoader";
import { getMonthName } from "../lib/commentFunction";

type PROPS = {
  commentId: string;
  ownerId: string;
  imageUrl: string;
  userName: string;
  createDate: string;
  commentMessage: string;
};

function getResponseMessage(body: unknown): string | null {
  if (
    typeof body === "object" &&
    body !== null &&
    "message" in body &&
    typeof body.message === "string"
  ) {
    return body.message;
  }
  return null;
}

export default function CommentComponent({
  commentId,
  ownerId,
  imageUrl,
  userName,
  createDate,
  commentMessage,
}: PROPS) {
  const updateComment = userStore((state) => state.updateComment);
  const removeComment = userStore((state) => state.removeComment);

  const setAppProcess = userStore((state) => state.setAppProcessing);

  const dayRef = useRef(new Date(createDate).getDate());
  const monthRef = useRef(getMonthName(new Date(createDate).getMonth()));
  const yearRef = useRef(new Date(createDate).getFullYear());

  // this will be display on the posted on
  const formattedDate = ` ${dayRef.current} ${monthRef.current} ${yearRef.current}`;

  const { data: session } = authClient.useSession();
  const userId = session?.user?.id ?? null;

  const [load, setLoad] = useState(false);
  const [editting, setEditting] = useState(false);

  const [comment, setComment] = useState(commentMessage);
  const commentRef = useRef(commentMessage);

  return (
    <div
      className="border border-white/20 bg-black/10 w-full md:w-[80%] lg:w-full  m-2 p-2 rounded-md"
      style={{
        backdropFilter: "blur(15px)",
        boxShadow: "1px 1px 9px rgba(0, 0, 0, 0.4)",
      }}
    >
      {/* this is the users header  */}
      <div className="my-2">
        <div className="flex flex-row items-center gap-2">
          <span className="w-5 h-5 overflow-hidden">
            <Image
              src={imageUrl === "" ? "/icons/default-icon.jpg" : imageUrl}
              alt="user icon preview"
              width={20}
              height={20}
              unoptimized
              // crossOrigin="anonymous"
              referrerPolicy="no-referrer"
            />
          </span>

          <h5 className="text-[cyan] space-x-0.5 text-sm">{userName}</h5>
        </div>

        <p className="text-xs p-0.5">
          Posted on: <time>{formattedDate}</time>
        </p>
      </div>

      {/* Main body container */}

      <div className="flex flex-col justify-between h-[80%] ">
        {/* This will be the user's comment text */}
        <div className=" max-h-55">
          {!editting ? (
            <p className="text-sm max-h-full p-2 overflow-y-auto">{comment}</p>
          ) : (
            <textarea
              className="resize-none w-full h-40 p-2 focus:outline-0 text-sm"
              value={comment}
              disabled={load}
              onChange={(e) => {
                const message = e.target.value;
                commentRef.current = message;
                setComment(message);
              }}
            ></textarea>
          )}
        </div>

        {/* Main comment buttons */}
        {!editting && !load && (
          <div className="flex flex-row gap-4 my-4">
            {/* editt button  */}
            <button
              className="cursor-pointer"
              style={{ display: ownerId === userId ? "block" : "none" }}
              aria-label="Edit Comment"
              onClick={() => setEditting(true)}
            >
              <PencilIcon className="text-white w-3.5 h-3.5" />
            </button>

            {/* Delete Button */}
            <button
              className="cursor-pointer"
              style={{ display: ownerId === userId ? "block" : "none" }}
              aria-label="delete Comment"
              onClick={async () => {
                try {
                  setLoad(true);
                  setAppProcess(true);
                  const deleteComment = await fetch("/api/delete-comment", {
                    method: "DELETE",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ commentId }),
                  });

                  const data: unknown = await deleteComment.json();
                  const message = getResponseMessage(data);
                  if (!deleteComment.ok) {
                    throw new Error(
                      message ??
                        `Failed to delete comment (HTTP ${deleteComment.status}).`,
                    );
                  }

                  if (message !== "Comment deleted successfully.")
                    throw new Error(message ?? "Failed to delete comment.");
                  removeComment(commentId);
                } catch (err: unknown) {
                  console.log(err);
                  alert(
                    `Error deleting:  ${err instanceof Error ? err.message : "Failed to delete comment!."}`,
                  );
                } finally {
                  setAppProcess(false);
                  setLoad(false);
                }
              }}
            >
              <TrashIcon className="text-white w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Edit buttons */}
        {editting && !load && (
          <div className="flex flex-row items-start justify-start py-2 gap-2 w-full">
            <button
              className="border border-white p-2 px-4 text-xs rounded-md cursor-pointer"
              disabled={load}
              onClick={async () => {
                const submittedComment = commentRef.current;
                setLoad(true);

                try {
                  const commentResposne = await fetch("/api/update-comment", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      commentId,
                      newCommentMessage: submittedComment,
                    }),
                  });

                  const data: unknown = await commentResposne.json();
                  const message = getResponseMessage(data);
                  if (!commentResposne.ok) {
                    throw new Error(
                      message ??
                        `Failed to update comment (HTTP ${commentResposne.status}).`,
                    );
                  }
                  if (message !== "Comment updated successfully")
                    throw new Error(message ?? "Failed to update comment");

                  // Update React state using the captured value
                  setComment(submittedComment);
                  updateComment(submittedComment, commentId);

                  setEditting(false);
                } catch (err: unknown) {
                  const errMessage =
                    err instanceof Error ? err.message : "Unknown error";
                  alert("This comment error: " + errMessage);
                } finally {
                  setLoad(false);
                }
              }}
            >
              Update
            </button>

            <button
              className="p-2 border border-white text-xs rounded-md cursor-pointer"
              onClick={() => {
                setComment(commentMessage);
                commentRef.current = commentMessage;
                setEditting(false);
              }}
            >
              Cancel Update
            </button>
          </div>
        )}

        {load && <SmallerLoader />}
      </div>
    </div>
  );
}
