import dbConnect from "@/lib/dbConnect";
import File from "@/models/File";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOption } from "../auth/[...nextauth]/option";



export async function POST(req: NextRequest) {
    await dbConnect();
    const session = await getServerSession(authOption);
    if (!session || !session.user) {
        return NextResponse.json({ error: "Unauthancated user", success: false }, { status: 400 })
    }
    try {
        const { name, type, children } = await req.json()
        if (name === "") {
            return NextResponse.json({ error: "fields are required", success: false }, { status: 400 })
        }
        const file = await File.create({
            name,
            type: "file",
            userId: session.user.id
        })

        if (!file) {
            return NextResponse.json({ error: "file is not created", success: false }, { status: 400 })
        }
        return NextResponse.json({ message: "file is created", file, success: true }, { status: 200 })
    } catch (error) {

        return NextResponse.json({ error: "internal server error", success: false }, { status: 500 })
    }
}