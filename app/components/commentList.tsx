"use client";
import { useEffect, useState } from "react";
import CommentComponent from "./commentComponent";
import { authClient } from "../lib/auth-client";
// import { getPageIndexes } from "../lib/commentFunction";
import { userStore } from "../stateManagement/userState";
import SphereLoader from "./sphereLoader";
import { loadComments, getPageIndexes } from "../lib/commentFunction";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid";

function calculatingPages(
  setTotalPages:(value: number)=> void,
  totalComments: number,
){setTotalPages(Math.ceil(totalComments / 4))}//end of calculating pages

export default function CommentList() {
  const { data: session } = authClient.useSession();
  const commentBeingPosted = userStore((state) => state.userIsPostingComment);

  const setPosting = userStore((state) => state.setPostingComment);
  const totalComments = userStore((state) => state.totalComments);

  const userId = session?.user.id;

  const usersComments = userStore((state) => state.usersComments);
  const [pageIndexes, setPageindexes] = useState<number[]>([]);

  const [totalPages, setTotalPages] = useState(Math.ceil(totalComments / 4));
  const [currentPageNumber, setCurrentPageNumber] = useState(1);

  const [disableBtn, setDisableBtn] = useState(false);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    if (usersComments.length === 0) 
      loadComments(setLoad, setTotalPages, currentPageNumber, setPageindexes);
    
     else 
      calculatingPages(setTotalPages, totalComments)

  }, [usersComments]);

  useEffect(() => {
    if (!commentBeingPosted) return;

    void loadComments(setLoad, setTotalPages, 1, setPageindexes, true).then(
      (loaded) => {
        if (loaded) setCurrentPageNumber(1);
        setPosting(false);
      },
    );
  }, [commentBeingPosted, setPosting]);

  return (
    <div className="flex flex-col max-h-120 w-[98%] px-4 p-2 overflow-hidden">
      <h4 className="text-center shrink-0">Read Comment</h4>

      {!load && pageIndexes.length > 0 && (
        <div className="scroll-track min-h-0 h-[60%] flex-1 lg:grid lg:grid-cols-2 gap-2 w-full py-4 overflow-x-hidden overflow-y-auto">
          {pageIndexes.map((storeIndex: number) => {
            const comment = usersComments[storeIndex];
            if (!comment?.commentId) return null;

            return (
              <CommentComponent
                key={comment.commentId}
                currentUserId={userId}
                commentId={comment.commentId}
                ownerId={comment.ownerId}
                imageUrl={comment.ownerAvatar}
                userName={comment.ownerName}
                createDate={comment.createdDate}
                commentMessage={comment.commentMessage}
                currentPageNumber={currentPageNumber}
                turnOffBtn={disableBtn}
                setOnOff={setDisableBtn}
                setPageIndexes={setPageindexes}
                setCurrentPageNumber={setCurrentPageNumber}
              />
            );
          })}
        </div>
      )}

      {load && (
        <div className="py-10 mx-auto">
          <SphereLoader loaderAction="Loading...." loaderSize="medium" />
        </div>
      )}

      {usersComments.length !== 0 && !load && (
        <div className="m-2 flex flex-row items-center justify-center gap-10 w-full">
          {/* Move back */}
          <button
            className="disabled:text-black/10 rounded-full m-2 p-0.5 cursor-pointer"
            style={{ boxShadow: "0 0 5px rgba(0, 0, 0, 0.2)" }}
            disabled={currentPageNumber === 1 || disableBtn}
            onClick={async () => {
              setPageindexes(
                getPageIndexes(usersComments.length, currentPageNumber - 1),
              );
              setCurrentPageNumber((prev) => prev - 1);
            }}
          >
            <ChevronLeftIcon className="w-5 h-5" />
          </button>

          <span className="text-white text-sm">page: {currentPageNumber}</span>

          {/* Move forward */}
          <button
            className="disabled:text-black/10 rounded-full m-2 p-0.5 cursor-pointer"
            style={{ boxShadow: "0 0 5px rgba(0, 0, 0, 0.2)" }}
            disabled={currentPageNumber === totalPages || disableBtn}
            onClick={async () => {
              if (currentPageNumber + 1 > totalPages) return;

              if (
                getPageIndexes(usersComments.length, currentPageNumber + 1)
                  .length === 0
              )
                await loadComments(
                  setLoad,
                  setTotalPages,
                  currentPageNumber + 1,
                  setPageindexes,
                );
              else
                setPageindexes(
                  getPageIndexes(usersComments.length, currentPageNumber + 1),
                );

              setCurrentPageNumber((prev) => prev + 1);
            }}
          >
            <ChevronRightIcon className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
