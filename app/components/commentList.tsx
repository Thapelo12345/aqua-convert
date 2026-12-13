"use client"
import CommentComponent from "./commentComponent";
import { userStore } from "../stateManagement/userState";

export default function CommentList() {
    const usersComments = userStore((state)=> state.usersComments)

  return (
    <div className="flex flex-col max-h-120 w-[98%] px-4 p-2 overflow-hidden">
      <h4 className="text-center shrink-0">Read Comment</h4>
      <div className="scroll-track min-h-0 flex-1 lg:grid lg:grid-cols-2 gap-2 items-start w-full py-4 overflow-x-hidden overflow-y-auto">
      {
        usersComments.map((comment)=>(
        <CommentComponent
        key={comment.commentId}
        commentId={comment.commentId}
        ownerId={comment.ownerId}
        imageUrl={comment.ownerAvatar}
        userName={comment.ownerName}
        createDate={comment.createdDate}
        commentMessage={comment.commentMessage}
        />
        ))
      }
    </div>
    </div>
  );
}