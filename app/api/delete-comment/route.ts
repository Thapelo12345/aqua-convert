import { NextResponse, NextRequest }from "next/server";
import mongoose from "mongoose";
import { Comment } from "@/app/schemas/schemas";
import { connectDB } from "@/app/lib/mongooseConnection";
import { auth } from "@/app/lib/auth";

export async function DELETE(req: NextRequest){
    const session = await auth.api.getSession({ headers: req.headers });
    const userId = session?.user?.id

    if (!userId) return NextResponse.json({message: "Unauthorized user!."}, {status: 401})
        
    try{

    const { commentId } = await req.json()

    if (typeof commentId !== "string" || !mongoose.isValidObjectId(commentId))
      throw new Error("Invalid comment ID.")

    if (mongoose.connection.readyState !== 1) await connectDB();

    const result = await Comment.deleteOne({ _id: commentId, ownerId: userId })

    if (result.deletedCount === 0)
      throw new Error("Comment not found.")

    return NextResponse.json({message: "Comment deleted successfully."}, {status: 200})
    }//end of try

    catch(err: unknown){
    console.error("This is the Error:\n", err)
    
    return NextResponse.json({message: "Internal Server Error"}, {status: 500})
    }
}