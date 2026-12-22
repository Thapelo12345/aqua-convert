"use client";
import { useEffect, useState } from "react";
import CommentComponent from "./commentComponent";
import { userStore } from "../stateManagement/userState";
import SphereLoader from "./sphereLoader";
import { loadComments, getPageIndexes } from "../lib/commentFunction";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid";

export default function CommentList() {
  const usersComments = userStore((state) => state.usersComments);

  const [pageIndexes, setPageindexes] = useState<number[]>([]);

  const [totalPages, setTotalPages] = useState(1);
  const [currentPageNumber, setCurrentPageNumber] = useState(1);

  const [load, setLoad] = useState(false);

  useEffect(() => {
    if (usersComments.length === 0)
      loadComments(setLoad, setTotalPages, currentPageNumber, setPageindexes);
  }, [usersComments, currentPageNumber]);

  return (
    <div className="flex flex-col max-h-120 w-[98%] px-4 p-2 overflow-hidden">
      <h4 className="text-center shrink-0">Read Comment</h4>

      {!load ? (
        <div className="scroll-track min-h-0 h-[60%] flex-1 lg:grid lg:grid-cols-2 gap-2 w-full py-4 overflow-x-hidden overflow-y-auto">
          {pageIndexes.map((storeIndex: number) => (
            <CommentComponent
              key={usersComments[storeIndex].commentId}
              commentId={usersComments[storeIndex].commentId}
              ownerId={usersComments[storeIndex].ownerId}
              imageUrl={usersComments[storeIndex].ownerAvatar}
              userName={usersComments[storeIndex].ownerName}
              createDate={usersComments[storeIndex].createdDate}
              commentMessage={usersComments[storeIndex].commentMessage}
            />
          ))}
        </div>
      ) : (
        <div className="py-10">
          <SphereLoader loaderAction="Loading...." loaderSize="medium" />
        </div>
      )}

      {usersComments.length !== 0 && !load && (
        <div className="m-2 flex flex-row items-center justify-center gap-10 w-full">
          <button
            className="disabled:text-black/10 rounded-full m-2 p-0.5 cursor-pointer"
            style={{ boxShadow: "0 0 5px rgba(0, 0, 0, 0.2)" }}
            disabled={currentPageNumber === 1}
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

          <button
            className="disabled:text-black/10 rounded-full m-2 p-0.5 cursor-pointer"
            style={{ boxShadow: "0 0 5px rgba(0, 0, 0, 0.2)" }}
            disabled={currentPageNumber === totalPages}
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
                );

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
