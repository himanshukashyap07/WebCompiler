import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process"
import fs from 'fs'



export async function POST(req: NextRequest): Promise<Response> {
    const { language, code } = await req.json();
    if (!language || !code) {
        return NextResponse.json({message:"Language and Code is required",success:true},{status:400})
    }
    try {
        let command,args;
        switch (language) {
            case "javascript":
                command = "node";
                args = ["run.js"];
                break;

            case "python":
                command = "py";
                args = ["run.py"];
                break;

            case "java":
                command = "javac";
                args = ["run.java"];
                break;

            case "c":
                command = "gcc";
                args = ["run.c", "-o", "output"];
                break;

            case "cpp":
                command = "g++";
                args = ["run.cpp", "-o", "output"];
                break;

            case "go":
                command = "go";
                args = ["run", "run.go"];
                break;

            case "ruby":
                command = "ruby";
                args = ["run.ruby"];
                break;

            case "php":
                command = "php";
                args = ["run.php"];
                break;

            default:
                return NextResponse.json({message:"Unsupported Language",success:false},{status:400})
        }
        const [fileName] = args;
        fs.writeFileSync(fileName, code)
        const process = spawn(command, args)
        let output = "";
        let error = "";
        process.stdout.on("data", (data) => {
            output += data.toString();
        })

        process.stderr.on("data", (data) => {
            error += data.toString()
        })

        setTimeout(() => {
            process.kill("SIGKILL")
        }, 20000)


        return new Promise<Response>((resolve) => {
            process.on("close", () => {
                resolve(NextResponse.json({ message: "code run successfully", output, error, success: true }, { status: 200 }))
            })
        })

    } catch (error) {
        return NextResponse.json({ message: "Internal server Error is running code", success: false }, { status: 500 })
    }
}