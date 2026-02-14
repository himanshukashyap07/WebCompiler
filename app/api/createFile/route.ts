import dbConnect from "@/lib/dbConnect";
import File from "@/models/File";
import { NextRequest, NextResponse } from "next/server";



export async function POST(req:NextRequest){
    await dbConnect();
    try {
        const {name,type,children} = await req.json()
        if (name === "") {
            return NextResponse.json({message:"fields are required",success:false},{status:400})
        }
        
        const file = await File.create({
            name,type:"file"
        })
        if (!file) {
            return NextResponse.json({message:"file is not created",success:false},{status:400})
        }
        return NextResponse.json({message:"file is created",file,success:true},{status:200})
    } catch (error) {
        
        return NextResponse.json({message:"internal server error",success:false},{status:500})
    }
}