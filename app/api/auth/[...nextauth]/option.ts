import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";


export const authOption: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            id: "credentials",
            name: "Credentials",
            credentials: {
                username:{label:"Enter Name",type:"text"},
                email: { label: "Enter Email ", type: "text" },
                password: { label: "Enter Password", type: "password"},
                phone:{label:"Enter phone number",type:"text"}
            },
            async authorize(credentials: any): Promise<any> {
                await dbConnect();
                try {
                    if (!credentials?.email || !credentials?.password) {
                        return
                    }

                    const user = await User.findOne({ email: credentials.email })
                    if (user) {
                        const comparePassword = await bcrypt.compare(credentials.password,user.password)
                        if (!comparePassword) {
                            return
                        }
                        return user
                    }
                    if (!credentials.username || !credentials.phone) {
                        return
                    }
                    const hashedPassword = await bcrypt.hash(credentials.password,10)
                    const isAdmin = (process.env.ADMIN_EMAIL === credentials.email)
                    const newUser = await User.create({
                        username:credentials.username,
                        phone:credentials.phone,
                        email:credentials.email,
                        password:hashedPassword,
                        role:isAdmin?"admin":"user",  
                    })
                    if (!newUser) {
                        return
                    }
                    const getUser = await User.findOne({email:credentials.email}).select("-password")
                    if (!getUser) {
                        return
                    }
                    return getUser

                } catch (error: any) {
                    return
                }
            }
        })
    ],
    callbacks: {
        async jwt({ token, user }) {
            // give data to token form user
            if (user) {
                token._id = user._id?.toString() || "" // user will not give us data esily so we created a file in types folder next-auth.d.ts
                token.username = user.username || ""
                token.email = user.email || ""
                token.phone = user.phone || "";
                token.role = user.role || "";
            }
            return token
        },
        async session({ session, token }) {
            if (token) {
                session.user = {
                    id: token._id,
                    username: token.username,
                    phone: token.phone,
                    email: token.email,
                    role: token.role,
                };
            }
            return session;
        },

    },
    // sign in route is automatically created by next-auth and handel by next-auth we doesn't need to create it or worry about it
    pages: {
        signIn: "/signin",
        error: "/signin"
    },
    session: {
        strategy: "jwt",
    },
    // secret key is used to encrypt the jwt token !very important and highly sensitive key
    secret: process.env.NEXTAUTH_SECRET

}
