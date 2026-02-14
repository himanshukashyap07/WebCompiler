import dbConnect from "@/lib/dbConnect";
import File from "@/models/File";
import { NextResponse } from "next/server";


export async function GET(){
    await dbConnect()
    try {
        const files = await File.find()
        return NextResponse.json({message:"files fetch successfully",files,success:true},{status:200})
    } catch (error) {
        console.log(error);
        
        return NextResponse.json({message:"Internal server Error in Fetching Files",success:false},{status:500})     
    }
}