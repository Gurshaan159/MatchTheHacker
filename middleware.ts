import { withAuth } from 'next-auth/middleware'

export default withAuth(
  function middleware(req) {
    // Add any additional middleware logic here
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Protect profile, search, and hackathons pages
        if (req.nextUrl.pathname.startsWith('/profile') ||
            req.nextUrl.pathname.startsWith('/search') ||
            req.nextUrl.pathname.startsWith('/hackathons')) {
          return !!token
        }
        return true
      },
    },
  }
)

export const config = {
  matcher: ['/profile/:path*', '/search/:path*', '/hackathons/:path*', '/messages/:path*']
}
