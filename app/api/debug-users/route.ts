import { NextResponse } from 'next/server'
import { prisma } from '../../../lib/prisma'

// GET - Check if users exist in database
export async function GET() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        password: true // Just to check if it exists, not to expose it
      }
    })

    return NextResponse.json({ 
      userCount: users.length,
      users: users.map(u => ({
        name: u.name,
        email: u.email,
        hasPassword: !!u.password
      }))
    })
  } catch (error) {
    console.error('Error checking users:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
