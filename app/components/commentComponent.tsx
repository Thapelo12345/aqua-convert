"use client";
import { TrashIcon, PencilIcon } from "@heroicons/react/24/solid";
import { useState, useRef } from "react";
import Image from "next/image";
import { userStore } from "../stateManagement/userState";
import SmallerLoader from "./smallerLoader";
import { getMonthName } from "../lib/commentFunction";
import { getPageIndexes } from "../lib/commentFunction";

type PROPS = {
  currentUserId: string | undefined;
  commentId: string;
  ownerId: string;
  imageUrl: string;
  userName: string;
  createDate: string;
  commentMessage: string;
  turnOffBtn: boolean;
  currentPageNumber: number;
  setOnOff: (value: boolean)=> void;
  setPageIndexes:(value: number[])=> void;
  setCurrentPageNumber: (value: number)=> void;
};

export default function CommentComponent({
  currentUserId,
  commentId,
  ownerId,
  imageUrl,
  userName,
  createDate,
  commentMessage,
  currentPageNumber,
  turnOffBtn,
  setOnOff,
  setPageIndexes,
  setCurrentPageNumber,
}: PROPS) {
  const updateComment = userStore((state) => state.updateComment);
  const removeComment = userStore((state) => state.removeComment);

  const usersComments = userStore((state)=> state.usersComments)
  const userIsLoggedIn = userStore((state)=> state.userLoggedIn)

  const setAppProcess = userStore((state) => state.setAppProcessing);
  const decrementComments = userStore((state)=> state.decrementComments)

  const dayRef = useRef(new Date(createDate).getDate());
  const monthRef = useRef(getMonthName(new Date(createDate).getMonth()));
  const yearRef = useRef(new Date(createDate).getFullYear());

  // this will be display on the posted on
  const formattedDate = ` ${dayRef.current} ${monthRef.current} ${yearRef.current}`;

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
        {(!editting && !load) && (
          <div className="py-2 flex flex-row gap-4 my-4">

            {/* editt button  */}
            <button
              className="cursor-pointer disabled:opacity-30"
              style={{ display: ownerId === currentUserId && userIsLoggedIn ? "block" : "none" }}
              aria-label="Edit Comment"
              disabled={turnOffBtn}
              onClick={() => setEditting(true)}
            >
              <PencilIcon className="text-white w-3.5 h-3.5" />
            </button>

            {/* Delete Button */}
            <button
              className="cursor-pointer disabled:opacity-30"
              style={{ display: ownerId === currentUserId && userIsLoggedIn ? "block" : "none" }}
              aria-label="delete Comment"
              disabled={turnOffBtn}
              onClick={async () => {
                try {
                  setLoad(true);
                  setOnOff(true)
                  setAppProcess(true);

                  const deleteComment = await fetch("/api/delete-comment", {
                    method: "DELETE",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ commentId }),
                  });
                  
                  if (!deleteComment.ok) 
                    throw new Error("Failed to connect to Server.");
                  
                  const serverData = await deleteComment.json()

                  if (serverData.message !== "Comment deleted successfully.")
                    throw new Error(serverData.message ?? "Failed to delete comment.");

                  const newIndexes = getPageIndexes(usersComments.length - 1, currentPageNumber)

                  if(newIndexes.length === 0 && currentPageNumber > 1){
                    const secondIndexes = getPageIndexes(usersComments.length - 1, currentPageNumber - 1)
                    
                    if(secondIndexes.length !== 0){
                      setPageIndexes(secondIndexes)
                      setCurrentPageNumber(currentPageNumber - 1)
                    }
                    
                  }
                  else setPageIndexes(newIndexes)

                  removeComment(commentId);
                  decrementComments()
                  
                } catch (err: unknown) {
                  console.log(err);
                  alert(`Error deleting:\n  ${err instanceof Error ? err.message : "Failed to delete comment!."}`);
                } finally {
                  setAppProcess(false);
                  setLoad(false);
                  setOnOff(false)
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
              className="border border-white p-2 px-4 text-xs rounded-md cursor-pointer disabled:opacity-30"
              disabled={load || turnOffBtn}
              onClick={async () => {
                const submittedComment = commentRef.current;
                setLoad(true);
                setOnOff(true)

                try {
                  const commentResposne = await fetch("/api/update-comment", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      commentId,
                      newCommentMessage: submittedComment,
                    }),
                  });

                  
                  if (!commentResposne.ok) 
                    throw new Error(`Failed to update comment (HTTP ${commentResposne.status}).`);

                  const serverData = await commentResposne.json()
                  
                  if (serverData.message !== "Comment updated successfully")
                    throw new Error(serverData.message ?? "Failed to update comment");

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
                  setOnOff(false)
                }
              }}
            >
              Update
            </button>

            <button
              className="p-2 border border-white text-xs rounded-md cursor-pointer disabled:opacity-30"
              disabled={turnOffBtn}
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
