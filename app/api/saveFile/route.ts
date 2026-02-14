import dbConnect from "@/lib/dbConnect";
import File from "@/models/File";
import { NextRequest, NextResponse } from "next/server";



export async function PUT(req: NextRequest) {
    await dbConnect();
    try {
        const { children, content, id } = await req.json()
        

        const file = await File.findByIdAndUpdate(id, {
                content
        },{ returnDocument:"after",runValidators: true } )
        if (!file) {
            return NextResponse.json({ message: "file is not created", success: false }, { status: 400 })
        }
        return NextResponse.json({ message: "file is created", file, success: true }, { status: 200 })
    } catch (error) {
        console.log(error);

        return NextResponse.json({ message: "internal server error", success: false }, { status: 500 })
    }
}