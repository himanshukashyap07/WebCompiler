import dbConnect from "@/lib/dbConnect";
import File from "@/models/File";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOption } from "../auth/[...nextauth]/option";
import mongoose from "mongoose";


export async function GET(){
    await dbConnect()
    const session = await getServerSession(authOption);
    if (!session || !session.user) {
        return NextResponse.json({error:"Unauthenticated user",success:false},{status:400})
    }
    try {
        const files = await File.aggregate([
            {
                $match:{
                    userId:new mongoose.Types.ObjectId(session.user.id)
                }
            }
        ])
        
        return NextResponse.json({message:"files fetch successfully",files,success:true},{status:200})
    } catch (error) {
        
        return NextResponse.json({message:"Internal server Error in Fetching Files",success:false},{status:500})     
    }
}