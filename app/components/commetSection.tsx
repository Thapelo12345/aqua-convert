"use client"
import { useRef, useState } from "react"
import Button from "./ui/button"
import { userStore } from "../stateManagement/userState"
import { authClient } from "../lib/auth-client"
import SmallerLoader from "./smallerLoader"

export default function CommentSection(){

    const incrementComments = userStore((state)=> state.incrementComments)
    const userIsCurrentlyPosting = userStore((state)=> state.setPostingComment)

    const commentMessageRef = useRef("")
    const postingRef = useRef(false)
    const pendingSubmissionRef = useRef<{
        requestId: string;
        commentMessage: string;
    } | null>(null)

    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const [posting, setPosting] = useState(false)

    const { data: session} = authClient.useSession();
    const userId = session?.user?.id ?? null;

    const appProcessing = userStore((state)=> state.appIsProcessing)
    const userIsLoggedIn = userStore((state)=> state.userLoggedIn)

    const userImage = userStore((state)=> state.userAvatarUrl)
    const userName = userStore((state)=> state.name)

    const addComment = userStore((state)=> state.addComment)
    const setAppProcessing = userStore((state)=> state.setAppProcessing)

    return(
        <section className="flex flex-col items-start p-2">
            <h6 className="text-sm">Write a Comment</h6>

            <textarea 
            ref={textareaRef}
            className="scroll-track resize-none w-full md:w-1/2 lg:w-123 h-46 border focus:outline-none p-2 text-xs bg-black/20 border-white/20 rounded-md overflow-y-auto"
            style={{backdropFilter: "blur(5px)"}}
            disabled={appProcessing || !userIsLoggedIn}
            onChange={(e)=> commentMessageRef.current = e.target.value}
            >
            </textarea>

            {/* <CommentComponent /> */}
            {!posting && (<>
            <Button buttonText="Post Comment" buttonAction={async()=>{

            if(postingRef.current) return

            commentMessageRef.current = textareaRef.current?.value ?? commentMessageRef.current
            const commentMessage = commentMessageRef.current.trim()
            if(commentMessage === "") return
            postingRef.current = true
            if (
                !pendingSubmissionRef.current ||
                pendingSubmissionRef.current.commentMessage !== commentMessage
            ) {
                const randomBytes = crypto.getRandomValues(new Uint8Array(12))
                pendingSubmissionRef.current = {
                    requestId: Array.from(randomBytes, (byte) =>
                        byte.toString(16).padStart(2, "0"),
                    ).join(""),
                    commentMessage,
                }
            }

            const [ ownerAvatar, ownerId, ownerName] = [userImage, userId, userName]

            try{
            setPosting(true)
            setAppProcessing(true)

            if(!ownerId) throw new Error("Failed to find user ID.")

            const waitingForId = await fetch("/api/new-comment",{
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(pendingSubmissionRef.current)
            })
            
            if(!waitingForId.ok) throw new Error("Failed to post comment")
            const data = await waitingForId.json()

            if(data.message !== "Comment posted successfully") throw new Error("Failed to post comment")
            if (
                typeof data.CloudCommentId !== "string" ||
                typeof data.createdDate !== "string"
            ) {throw new Error("Invalid comment response.")}

            const commentId = data.CloudCommentId
            pendingSubmissionRef.current = null

           
            addComment({
            commentId,
            ownerAvatar,
            ownerName,
            ownerId,
            createdDate: data.createdDate,
            commentMessage
            })

            incrementComments()
            userIsCurrentlyPosting(true)
            
            commentMessageRef.current = ""
            if (textareaRef.current) textareaRef.current.value = ""
            }//end of try

            catch(err: unknown){
            console.log("This is the comment Error message:\n", err)
            const errMessage = err instanceof Error ? err.message : "Unknown error"
            alert("Error posting comment: " + errMessage)
            }
            finally{
            postingRef.current = false
            setPosting(false)
            setAppProcessing(false)
            }
            }} />

            <Button buttonText="Clear" buttonAction={()=>{
              commentMessageRef.current = ""
              if (textareaRef.current) textareaRef.current.value = ""
            }} />
            </>)}

            {posting && (<SmallerLoader />)}
        </section>
    )
}