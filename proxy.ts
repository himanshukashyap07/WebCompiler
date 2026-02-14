import withAuth from "next-auth/middleware"
import { NextResponse } from "next/server"



export default withAuth(
    function middleware() {
        return NextResponse.next();
    }, {
    callbacks: {
        authorized: ({ token, req }: any) => {
            const {pathname} = req.nextUrl;
            if (pathname.startsWith("/api/signin") || pathname.startsWith("/api/auth/") || pathname.startsWith("/signin")) return true

            return !!token
        }
    }
}
)

export const config = {
    matcher: [
        "/((?!api/auth|_next|favicon.ico).*)",
    ]
}
