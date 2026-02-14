import mongoose,{Document, Schema} from "mongoose";

export interface IFile extends Document{
    name:string;
    type: "file" | "folder";
    content?: string;
    childrens?: [mongoose.Schema.Types.ObjectId];
    userId:mongoose.Schema.Types.ObjectId;
}

const fileSchema = new Schema<IFile>({
    name:{
        type:String,
        required:true
    },
    type:{
        type:String,
        enum:["file","folder"],
        default:"file"
    },
    content:{
        type:String 
    },
    childrens:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"File"
        }
    ],
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    }
},{timestamps:true})

const File = mongoose.models.File || mongoose.model("File",fileSchema)
export default File;