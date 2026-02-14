"use client"

import { language, languageMap } from "@/data/data";
import Editor from "@monaco-editor/react";
import axios from "axios";
import { ChevronRight, CrossIcon, File, Folder, LoaderCircle, Moon, Play, Save, Sun, Trash } from "lucide-react";
import { useEffect, useState } from "react";
import { Pane, SplitPane } from "react-split-pane";
import { toast } from "react-toastify";

type FileItem = {
    _id: string;
    name: string;
    type: "file" | "folder";
    content?: string;
    children?: FileItem[];
};

export default function Page() {
    const [content, setContent] = useState("")
    const [codingLang, setCodingLang] = useState("javascript")
    const [darkmode, setDarkMode] = useState("vs-dark")
    const [files, setFiles] = useState<FileItem[]>([]);
    const [activeFile, setActiveFile] = useState<FileItem | null>(null);
    const [filename, setFilename] = useState("");
    const [enableInput, setEnableInput] = useState(false)
    const [getFileLoading, setGetFileLoading] = useState(false)
    const [saveFileLoading, setSaveFileLoading] = useState(false)
    const [codeRunOutput, setCodeRunOutput] = useState("");
    const [codeRunError, setCodeRunError] = useState("");
    const [showTerminal, setShowTerminal] = useState(false)



    useEffect(() => {
        async function getFiles() {
            try {
                setGetFileLoading(true)
                const files = await axios.get("/api/getFile");
                setFiles(files.data.files)
                setGetFileLoading(false)
            } catch (error) {
                toast("An Error occure, File not get")
                setGetFileLoading(false)
                return;
            }
        }
        getFiles()
    }, [])


    const handleSaveFile = async () => {
        if (!activeFile) { toast("Choose a file"); return; }
        if (!content) { toast("File is not save"); return; }
        setSaveFileLoading(true)
        try {
            const updateFile = await axios.put("/api/saveFile", { id: activeFile?._id, content })
            if (!updateFile) {
                toast("File is not selected")
                setSaveFileLoading(false)
                return;
            }
            setActiveFile(updateFile.data.file)
            setSaveFileLoading(false)
        } catch (error) {
            toast("File is not saved")
            setSaveFileLoading(false)
            return;
        }


    };
    useEffect(() => {
        const handleKeyDown = (event: any) => {
            if (event.ctrlKey && event.key === "s") {
                event.preventDefault(); // stop browser's "Save Page" dialog
                handleSaveFile();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [handleSaveFile]);



    const handleCreateFile = async () => {
        setEnableInput(true)
        if (!filename.trim()) return;

        const newFile = await axios.post("/api/createFile", { name: filename })
        if (!newFile) {
            toast("New FIle is not create Error Occure")
            return
        }

        setFiles([...files, newFile.data.file]);
        setFilename("");
        setEnableInput(false);
    }


    // const handleCreateFolder = () => {
    //     if (!filename.trim()) return;
    //     setEnableInput(true)
    //     const newFolder: FileItem = {
    //         id: Date.now().toString(),
    //         name: filename,
    //         type: "folder",
    //         children: [],
    //     };

    //     setFiles([...files, newFolder]);
    //     setFilename("");
    //     setEnableInput(false);
    // }
    const handleDelete = async () => {
        if (!activeFile) { toast("File is not selected"); return; }
        const deleteFile = await axios.delete("/api/deleteFile", { params: { id: activeFile._id } })
        if (!deleteFile) {
            toast("Error occure in deleting file ")
        }
        setFiles(files.filter((file) => file._id !== activeFile._id));
        setActiveFile(null);
        setContent("");
    }
    const handleRunCode = async () => {
        if (!content) { toast("File is not save"); return; }
        try {
            const res = await axios.post("/api/runCode", { language: codingLang, code: content })
            if (!res) {
                toast("Error is code running")
                return;
            }
            setCodeRunOutput(res.data.output);
            setCodeRunError(res.data.error);
        } catch (error) {
            toast("Network Error")
            return;
        }
    }



    return (
        <div className="h-screen flex flex-col">
            <span className="absolute left-1/2 translate-2" onClick={() => setShowTerminal(!showTerminal)}><CrossIcon /></span>
            <div className="flex md:flex-row text-black justify-between items-center px-4 py-2 gap-3 border-b-2 border-slate-500">
                <div className="flex flex-wrap justify-center md:justify-start gap-2">
                    <select className="border-2 md:border-4 text-sm border-teal-800 rounded-2xl text-white" onChange={(e) => setCodingLang(languageMap[e.target.value])}>
                        {language &&
                            language.map((lang, index) => (
                                <option
                                    key={index}
                                    value={lang}
                                    className="bg-black border-none"

                                >
                                    {lang}
                                </option>
                            ))}

                    </select>
                </div>

                <div className="flex text-white justify-around gap-3 items-center">
                    <button onClick={handleSaveFile} className="md:hidden ">{saveFileLoading ? <LoaderCircle className="animate-spin font-medium text-blue-500" /> : <Save />}</button>
                    <button className="ml-2 hover:text-teal-400" onClick={handleRunCode}><Play /></button>
                    <div
                        className="cursor-pointer"
                        onClick={() =>
                            setDarkMode(
                                darkmode === "vs-dark" ? "light" : "vs-dark"
                            )
                        }
                    >
                        {darkmode === "vs-dark" ? <Moon /> : <Sun />}

                    </div>
                </div>
            </div>

            {/* Main Layout */}
            <div className="flex flex-1 overflow-hidden">
                <SplitPane
                    direction="horizontal"
                >
                    {/* Sidebar */}
                    <Pane minSize={50} defaultSize={180} maxSize={400} className="border-r hidden sm:block border-gray-300 bg-gray-900 text-white">
                        <div className="flex flex-col h-full ">
                            <div className={`p-3 border-b-2 ${getFileLoading ? "border-blue-500 animate-pulse" : "border-slate-500"}`}>
                                <div className="flex justify-between items-center ">
                                    <p className="font-bold text-sm md:text-base">
                                        Files
                                    </p>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={handleDelete}
                                            className="hover:text-red-400"
                                        >
                                            <Trash size="20px" />
                                        </button>
                                        <button
                                            onClick={handleCreateFile}
                                            className="hover:text-green-400"
                                        >
                                            <File size="20px" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="p-3 flex-1 overflow-y-auto">
                                <input
                                    type="text"
                                    className={`border border-gray-500 bg-gray-800 text-white w-full px-2 py-1 rounded ${enableInput ? "" : "hidden"}`}
                                    value={filename}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            handleCreateFile();
                                        }
                                    }}
                                    onChange={(e) =>
                                        setFilename(e.target.value)
                                    }
                                />

                                <div className="mt-3 space-y-1 ">
                                    {files.map((item) => (
                                        <div
                                            key={item._id}
                                            className={`flex items-center gap-2 cursor-pointer text-sm md:text-base
                                        ${item._id === activeFile?._id
                                                    ? "bg-slate-600 rounded-md px-2 py-1"
                                                    : "px-2 py-1"
                                                }`}
                                            onClick={() => {
                                                if (item.type === "file") {
                                                    setActiveFile(item);
                                                    setContent(
                                                        item.content || ""
                                                    );
                                                }
                                            }}
                                        >
                                            {item.type === "file" ? (
                                                <File size={16} />
                                            ) : (
                                                <Folder size={16} />
                                            )}
                                            <span className="truncate">
                                                {item.name}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </Pane>

                    {/* Editor */}
                    <Pane >
                        {files.length > 0 && activeFile ? (
                            <SplitPane direction="vertical">
                                <Pane className="flex" defaultSize={"100%"}>
                                    <Editor
                                        key={codingLang}
                                        height={"100%"}
                                        theme={darkmode}
                                        language={codingLang}
                                        value={content}
                                        onChange={(value) => {
                                            setContent(value || "");
                                            if (activeFile) {
                                                setFiles((prev) =>
                                                    prev.map((file) =>
                                                        file._id === activeFile._id
                                                            ? {
                                                                ...file,
                                                                content:
                                                                    value || "",
                                                            }
                                                            : file
                                                    )
                                                );
                                            }
                                        }}
                                    />
                                </Pane>
                                <Pane minSize={0} defaultSize={120} maxSize={400} className={`border-t-4 border-gray-300 bg-gray-900 text-white ${showTerminal ? "flex" : "hidden"} flex-col`}>
                                    <div className="w-full h-10 inline-flex items-center gap-10 p-2 bg-slate-800 ">
                                        <span>Terminal</span>
                                    </div>
                                    <div className="flex-1 p-2 overflow-auto">
                                        <span>
                                            <span>
                                                ~ {activeFile && activeFile.name}.{codingLang === "javascript" ? "js" : codingLang === "python" ? "py" : codingLang === "typescript" ? "ts" : codingLang}<ChevronRight className="inline" />
                                            </span>
                                            <pre>
                                                {codeRunOutput}
                                                {codeRunError}
                                            </pre>
                                        </span>
                                    </div>
                                </Pane>
                            </SplitPane>
                        ) : (
                            <div
                                className={`h-full text-xl md:text-3xl font-bold flex justify-center items-center 
                            ${darkmode === "vs-dark"
                                        ? "bg-slate-800 text-blue-500"
                                        : "bg-white text-teal-500"
                                    }`}
                                onClick={handleCreateFile}
                            >
                                <p className="italic text-center px-4">
                                    Create A New File
                                </p>
                            </div>
                        )}
                    </Pane>
                </SplitPane>
            </div>
        </div>
    );

}