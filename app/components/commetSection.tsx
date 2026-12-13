"use client"

import { useRef } from "react"
import Button from "./ui/button"
import { userStore } from "../stateManagement/userState"
import { authClient } from "../lib/auth-client"

export default function CommentSection(){
    const commentMessageRef = useRef("")
    const postingRef = useRef(false)

    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const { data: session} = authClient.useSession();
    const userId = session?.user?.id ?? null;

    const userImage = userStore((state)=> state.userAvatarUrl)
    const userName = userStore((state)=> state.name)

    const addComment = userStore((state)=> state.addComment)

    return(
        <section className="flex flex-col items-start p-2">
            <h6 className="text-sm">Write a Comment</h6>

            <textarea 
            ref={textareaRef}
            className="scroll-track resize-none w-full md:w-1/2 lg:w-123 h-46 border focus:outline-none p-2 text-xs bg-black/20 border-white/20 rounded-md overflow-y-auto"
            style={{backdropFilter: "blur(5px)"}}
            onChange={(e)=> commentMessageRef.current = e.target.value}
            >
            </textarea>

            {/* <CommentComponent /> */}
            <Button buttonText="Post Comment" buttonAction={async()=>{

            if(postingRef.current) return

            commentMessageRef.current = textareaRef.current?.value ?? commentMessageRef.current
            const commentMessage = commentMessageRef.current.trim()
            if(commentMessage === "") return
            postingRef.current = true

            const [ ownerAvatar, ownerId, ownerName] = [userImage, userId, userName]

            try{

            if(!ownerId) throw new Error("Failed to find user ID.")

            const waitingForId = await fetch("/api/new-comment",{
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(
                { commentMessage })
            })

            if(!waitingForId.ok) throw new Error("Failed to post comment")
            const data = await waitingForId.json()

            if(data.message !== "Comment posted successfully") throw new Error("Failed to post comment")
            if (
                typeof data.CloudCommentId !== "string" ||
                typeof data.createdDate !== "string" ||
                typeof data.expireDate !== "string"
            ) {
                throw new Error("Invalid comment response.")
            }

            const commentId = data.CloudCommentId
           
            addComment({
                commentId,
                ownerAvatar,
                ownerName,
                ownerId,
                createdDate: data.createdDate,
                expireDate: data.expireDate,
                commentMessage
            })
            commentMessageRef.current = ""
            if (textareaRef.current) textareaRef.current.value = ""
            }//end of try

            catch(err: unknown){
            const errMessage = err instanceof Error ? err.message : "Unknown error"
            alert("Error posting comment: " + errMessage)
            }
            finally{
            postingRef.current = false
            }
            }} />

            <Button buttonText="Clear" buttonAction={()=>{
              commentMessageRef.current = ""
              if (textareaRef.current) textareaRef.current.value = ""
            }} />
        </section>
    )
}