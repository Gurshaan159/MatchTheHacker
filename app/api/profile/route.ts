import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const profileSchema = z.object({
  bio: z.string().optional(),
  skills: z.array(z.string()).optional(),
  hackathons: z.array(z.string()).optional(),
  location: z.string().optional(),
  github: z.string().url().optional().or(z.literal('')),
  linkedin: z.string().url().optional().or(z.literal('')),
  website: z.string().url().optional().or(z.literal('')),
})

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id }
    })

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    return NextResponse.json({
      ...profile,
      skills: JSON.parse(profile.skills),
      hackathons: JSON.parse(profile.hackathons),
    })
  } catch (error) {
    console.error('Profile fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = profileSchema.parse(body)

    const profile = await prisma.profile.upsert({
      where: { userId: session.user.id },
      update: {
        bio: validatedData.bio,
        skills: JSON.stringify(validatedData.skills || []),
        hackathons: JSON.stringify(validatedData.hackathons || []),
        location: validatedData.location,
        github: validatedData.github,
        linkedin: validatedData.linkedin,
        website: validatedData.website,
      },
      create: {
        userId: session.user.id,
        bio: validatedData.bio,
        skills: JSON.stringify(validatedData.skills || []),
        hackathons: JSON.stringify(validatedData.hackathons || []),
        location: validatedData.location,
        github: validatedData.github,
        linkedin: validatedData.linkedin,
        website: validatedData.website,
      }
    })

    return NextResponse.json({
      ...profile,
      skills: JSON.parse(profile.skills),
      hackathons: JSON.parse(profile.hackathons),
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Profile update error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
