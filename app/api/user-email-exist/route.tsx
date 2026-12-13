import { User } from "@/app/schemas/schemas"
import { connectDB } from "@/app/lib/mongooseConnection"
import { auth } from "@/app/lib/auth";
import { NextResponse, NextRequest } from "next/server";

export async function POST(req: NextRequest){
    const session = await auth.api.getSession({ headers: req.headers });

    if(!session) return NextResponse.json({message: "Unauthorized used!."}, {status: 401})

    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({message: "Invalid request body!."}, {status: 400})
    }

    const userEmail =
        typeof body === "object" &&
        body !== null &&
        !Array.isArray(body) &&
        "userEmail" in body
            ? body.userEmail
            : undefined;

    if(typeof userEmail !== "string" || !userEmail.trim()) {
        return NextResponse.json({message: "No Email FOUND!."}, {status: 400})
    }

    try{
    await connectDB();

    const userEmailExist = await User.findOne({email: userEmail.trim()})
    const responseMessage = !userEmailExist ? "Email not Found" : "Email exist"
    return Response.json({message: responseMessage}, { status: 200})

    }
    catch(err: unknown){

    console.error("This is the user email Errro:\n", err)
    return NextResponse.json({message: "Internal Server Error"}, {status: 500})
    }
}