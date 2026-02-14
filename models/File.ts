import mongoose,{Document, Schema} from "mongoose";

export interface IFile extends Document{
    name:string;
    type: "file" | "folder";
    content?: string;
    children?: mongoose.Schema.Types.ObjectId;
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
    children:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"File"
        }
    ]
},{timestamps:true})

const File = mongoose.models.File || mongoose.model("File",fileSchema)
export default File;