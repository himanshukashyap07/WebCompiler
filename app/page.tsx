"use client"

import { language, languageMap } from "@/data/data";
import Editor from "@monaco-editor/react";
import axios from "axios";
import { ChevronRight, File, Folder, LoaderCircle, Moon, Play, Save, Sun, Trash, User } from "lucide-react";
import { getSession, signOut } from "next-auth/react";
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

export default function Home() {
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
    const [isSmallScreen, setIsSmallScreen] = useState(false)
    const [isHovered, setIsHovered] = useState(false);

    const [user, setUser] = useState({
        username: "",
        email: "",
        phone: ""
    })

    useEffect(() => {
        async function getUser() {
            const session = await getSession();
            if (!session) {
                toast("user is not authenticated")
                return
            }
            const { user } = session
            setUser({
                username: user.username,
                email: user.email,
                phone: user.phone
            })

        }
        getUser()
    }, [])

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
    useEffect(() => {
        if (window.innerWidth < 768) {
            setIsSmallScreen(true)
        } else {
            setIsSmallScreen(false)
        }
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
    const handleOutSideClick = () => {
        if (enableInput) {
            if (!content) {
                setEnableInput(false)
            } else {
                handleCreateFile()
            }
        }
    }



    return (
        <div className="h-screen flex flex-col bg-linear-to-r from-slate-900 via-indigo-900 to-teal-900">
            {/* Top Bar */}
            <div className="flex text-white justify-between items-center px-4 py-3 gap-3 border-b-2 border-teal-400">
                {/* Language Selector */}
                <div className="flex flex-wrap justify-center md:justify-start gap-2">
                    <select
                        className="border-2 md:border-4 text-sm border-teal-500 rounded-xl bg-slate-800 text-teal-200 px-2 py-1 focus:ring-2 focus:ring-teal-400"
                        onChange={(e) => setCodingLang(languageMap[e.target.value])}
                    >
                        {language &&
                            language.map((lang, index) => (
                                <option
                                    key={index}
                                    value={lang}
                                    className="bg-slate-900 text-teal-200"
                                >
                                    {lang}
                                </option>
                            ))}
                    </select>
                </div>
                <div
                    className="relative inline-block"
                    onMouseEnter={() => setIsHovered(true)}
                    onMouseLeave={() => setIsHovered(false)}
                >
                    <User />

                    {isHovered && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg p-4 z-50">
                            <p className="font-semibold text-gray-800">Name: {user.username}</p>
                            <p className="text-sm text-gray-500">{user.email}</p>
                            <p className="text-sm text-gray-500">{user.phone}</p>
                            <button
                                onClick={()=>signOut()}
                                className="mt-3 w-full py-2 text-white rounded-md bg-linear-to-r from-teal-400 via-blue-500 to-pink-500 hover:opacity-90 focus:outline-none"
                            >
                                Logout
                            </button>
                        </div>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="flex text-teal-200 justify-around gap-4 items-center">
                    <button onClick={handleSaveFile} className="md:hidden hover:text-teal-400">
                        {saveFileLoading ? (
                            <LoaderCircle className="animate-spin text-blue-400" />
                        ) : (
                            <Save />
                        )}
                    </button>
                    <button
                        className="ml-2 hover:text-emerald-400 transition-colors"
                        onClick={handleRunCode}
                    >
                        <Play />
                    </button>
                    <div
                        className="cursor-pointer hover:text-rose-400 transition-colors"
                        onClick={() =>
                            setDarkMode(darkmode === "vs-dark" ? "light" : "vs-dark")
                        }
                    >
                        {darkmode === "vs-dark" ? <Moon /> : <Sun />}
                    </div>
                </div>
            </div>

            {/* Main Layout */}
            <div className="flex flex-1 overflow-hidden">
                <SplitPane direction={`${isSmallScreen ? "vertical" : "horizontal"}`}>
                    {/* Sidebar */}
                    <Pane
                        minSize={50}
                        defaultSize={120}
                        maxSize={400}
                        className="border-r sm:block border-teal-500 bg-slate-800 text-teal-100"
                    >
                        <div className="flex flex-col h-full">
                            <div
                                className={`p-3 border-b-2 ${getFileLoading ? "border-blue-400 animate-pulse" : "border-teal-500"
                                    }`}
                            >
                                <div className="flex justify-between items-center">
                                    <p className="font-bold text-sm md:text-base">Files</p>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={handleDelete}
                                            className="hover:text-rose-400 transition-colors"
                                        >
                                            <Trash size="20px" />
                                        </button>
                                        <button
                                            onClick={handleCreateFile}
                                            className="hover:text-emerald-400 transition-colors"
                                        >
                                            <File size="20px" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* File List */}
                            <div className="p-3 flex-1 overflow-y-auto">
                                <input
                                    type="text"
                                    className={`border border-teal-500 bg-slate-700 text-white w-full px-2 py-1 rounded-lg focus:ring-2 focus:ring-teal-400 ${enableInput ? "" : "hidden"
                                        }`}
                                    value={filename}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            handleCreateFile();
                                        }
                                    }}
                                    onChange={(e) => setFilename(e.target.value)}
                                />

                                <div className="flex items-center md:mt-3 md:block">
                                    {files.map((item) => (
                                        <div
                                            key={item._id}
                                            className={`flex items-center gap-2 cursor-pointer text-sm md:text-base transition-colors 
                                                    ${item._id === activeFile?._id
                                                    ? "bg-teal-700 rounded-md px-2 py-1"
                                                    : "px-2 py-1 hover:bg-slate-700 rounded-md"
                                                }`}
                                            onClick={() => {
                                                if (item.type === "file") {
                                                    setActiveFile(item);
                                                    setContent(item.content || "");
                                                }
                                            }}
                                        >
                                            {item.type === "file" ? (
                                                <File size={16} />
                                            ) : (
                                                <Folder size={16} />
                                            )}
                                            <span className="truncate">{item.name}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </Pane>

                    {/* Editor + Terminal */}
                    <Pane defaultSize={"100%"}>
                        {files.length > 0 && activeFile ? (
                            <SplitPane direction="vertical">
                                <Pane defaultSize={"70%"}>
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
                                                            ? { ...file, content: value || "" }
                                                            : file
                                                    )
                                                );
                                            }
                                        }}
                                    />
                                </Pane>
                                <Pane
                                    minSize={30}
                                    defaultSize={isSmallScreen ? 120 : 230}
                                    className="border-t-4 border-teal-500 bg-slate-900 text-teal-100 flex flex-col"
                                >
                                    <div className="w-full h-10 inline-flex items-center gap-10 p-2 bg-slate-800">
                                        <span className="font-semibold text-teal-300">Terminal</span>
                                    </div>
                                    <div className="flex-1 p-2 overflow-auto text-sm">
                                        <span>
                                            ~ {activeFile && activeFile.name}.
                                            {codingLang === "javascript"
                                                ? "js"
                                                : codingLang === "python"
                                                    ? "py"
                                                    : codingLang === "typescript"
                                                        ? "ts"
                                                        : codingLang}
                                            <ChevronRight className="inline" />
                                        </span>
                                        <pre className="text-emerald-300">{codeRunOutput}</pre>
                                        <pre className="text-rose-400">{codeRunError}</pre>
                                    </div>
                                </Pane>
                            </SplitPane>
                        ) : (
                            <div
                                className={`h-full text-xl md:text-3xl font-bold flex justify-center items-center cursor-pointer
                                        ${darkmode === "vs-dark"
                                        ? "bg-slate-800 text-blue-400"
                                        : "bg-white text-teal-600"
                                    }`}
                                onClick={enableInput ? handleOutSideClick : handleCreateFile}
                            >
                                <p className="italic text-center px-4">Create A New File</p>
                            </div>
                        )}
                    </Pane>
                </SplitPane>
            </div>
        </div>
    );

}