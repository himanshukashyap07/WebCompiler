import mongoose,{Document, Schema} from 'mongoose'

interface Ifile{
    _id:mongoose.Schema.Types.ObjectId;
}

export interface IUser extends Document{
    username:string;
    email:string;
    password:string;
    phone:string;
    files:[Ifile];
    role:string;
}

const userSchema = new Schema<IUser>({
    username:{
        type:String,
        required:true,
        trim:true,
    },
    email:{
        type:String,
        required:true,
        unique:true,
        toLowerCase:true,
        trim:true,
        index:true,
    },
    password:{
        type:String,
        required:true,
        trim:true,
    },
    phone:{
        type:String,
        required:true,
        unique:true,
        maxlength:12
    },
    role:{
        type:String,
        enum:["user","admin"],
        default:"user"
    },
    files:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"File"
        }
    ]


},{timestamps:true})

const User = mongoose.models.User || mongoose.model("User",userSchema)

export default User;