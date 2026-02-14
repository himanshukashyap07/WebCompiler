import dbConnect from "@/lib/dbConnect";
import File from "@/models/File";
import { isUser } from "@/utils/isUser";
import { NextRequest, NextResponse } from "next/server";



export async function PUT(req: NextRequest) {
    await dbConnect();
    const authenticatedUser = await isUser();
    if (!authenticatedUser) {
        return NextResponse.json({error:"Unauthenticated User",success:false},{status:400})
    }
    try {
        const { children, content, id } = await req.json()
        

        const file = await File.findByIdAndUpdate(id, {
                content
        },{ returnDocument:"after",runValidators: true } )
        if (!file) {
            return NextResponse.json({ error: "file is not created", success: false }, { status: 400 })
        }
        return NextResponse.json({ message: "file is created", file, success: true }, { status: 200 })
    } catch (error) {

        return NextResponse.json({ error: "internal server error", success: false }, { status: 500 })
    }
}