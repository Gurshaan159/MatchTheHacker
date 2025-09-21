import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../../lib/auth'
import { prisma } from '../../../lib/prisma'
import { z } from 'zod'

const hackathonSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  location: z.string().min(1, 'Location is required'),
  date: z.string().min(1, 'Date is required'),
  website: z.string().url().optional().or(z.literal(''))
})

// GET - Fetch all hackathons
export async function GET() {
  try {
    const hackathons = await prisma.hackathon.findMany({
      orderBy: {
        startDate: 'asc'
      }
    })

    return NextResponse.json(hackathons)
  } catch (error) {
    console.error('Error fetching hackathons:', error)
    return NextResponse.json(
      { error: 'Failed to fetch hackathons' },
      { status: 500 }
    )
  }
}

// POST - Create a new hackathon
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = hackathonSchema.parse(body)

    // Parse the date string to DateTime
    const startDate = new Date(validatedData.date)
    
    const hackathon = await prisma.hackathon.create({
      data: {
        name: validatedData.name,
        description: validatedData.description || null,
        location: validatedData.location,
        startDate: startDate,
        website: validatedData.website || null,
      }
    })

    // Also add to user's profile
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { profile: true }
    })

    if (user) {
      const currentHackathons = user.profile?.hackathons 
        ? JSON.parse(user.profile.hackathons)
        : []

      if (!currentHackathons.includes(hackathon.name)) {
        const updatedHackathons = [...currentHackathons, hackathon.name]
        
        await prisma.profile.upsert({
          where: { userId: user.id },
          update: {
            hackathons: JSON.stringify(updatedHackathons)
          },
          create: {
            userId: user.id,
            bio: '',
            skills: '[]',
            hackathons: JSON.stringify(updatedHackathons)
          }
        })
      }
    }

    return NextResponse.json(hackathon, { status: 201 })
  } catch (error) {
    console.error('Error creating hackathon:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create hackathon' },
      { status: 500 }
    )
  }
}
