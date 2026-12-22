import { User } from "@/app/schemas/schemas"
import { connectDB } from "@/app/lib/mongooseConnection"
import { NextResponse, NextRequest } from "next/server";
import mongoose from "mongoose"

export async function POST(req: NextRequest){

    try{
    const { userEmail } = await req.json()

    if(!userEmail) throw new Error("No user Email FOUND!.")
    
   if (mongoose.connection.readyState !== 1) await connectDB();

    const userEmailExist = await User.findOne({email: userEmail.trim()})
    const responseMessage = !userEmailExist ? "Email not Found" : "Email exist"
    return Response.json({message: responseMessage}, { status: 200})
    }
    
    catch(err: unknown){

    console.error("This is the user email Errro:\n", err)
    return NextResponse.json({message: "Internal Server Error"}, {status: 500})
    }
}