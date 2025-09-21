import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const hackathon = searchParams.get('hackathon')
    const skill = searchParams.get('skill')

    // Build search conditions - only filter by user input
    const whereConditions: any = {
      userId: { not: session.user.id } // Exclude current user
    }

    if (hackathon) {
      whereConditions.hackathons = {
        contains: hackathon
      }
    }

    if (skill) {
      whereConditions.skills = {
        contains: skill
      }
    }

    // Find profiles based on user filters only
    const profiles = await prisma.profile.findMany({
      where: whereConditions,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Format the profiles for display
    const formattedProfiles = profiles.map(profile => {
      return {
        ...profile,
        skills: JSON.parse(profile.skills),
        hackathons: JSON.parse(profile.hackathons),
      }
    })

    return NextResponse.json(formattedProfiles)
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
