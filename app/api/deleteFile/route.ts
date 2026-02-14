import dbConnect from "@/lib/dbConnect";
import File from "@/models/File";
import { NextRequest, NextResponse } from "next/server";


export async function DELETE(req: NextRequest) {
    await dbConnect();
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");
        const file = await File.findByIdAndDelete(id);
        if (!file) {
            return NextResponse.json({ message: "file not deleted", success: false }, { status: 400 })
        }
        return NextResponse.json({ message: "file Deleted Successfully", success: true }, { status: 200 })
    } catch (error) {
        console.log(error);

        return NextResponse.json({ message: "Internal server Error", success: false }, { status: 500 })

    }
}