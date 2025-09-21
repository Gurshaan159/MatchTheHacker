import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../../lib/auth'
import { prisma } from '../../../lib/prisma'

// GET - Fetch all conversations for the current user
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [
          { participant1: user.id },
          { participant2: user.id }
        ]
      },
      include: {
        user1: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        user2: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        messages: {
          orderBy: {
            createdAt: 'desc'
          },
          take: 1,
          include: {
            sender: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      },
      orderBy: {
        updatedAt: 'desc'
      }
    })

    // Format conversations for the frontend
    const formattedConversations = conversations.map(conversation => {
      const otherUser = conversation.participant1 === user.id 
        ? conversation.user2 
        : conversation.user1
      
      const lastMessage = conversation.messages[0]

      return {
        id: conversation.id,
        otherUser,
        lastMessage: lastMessage ? {
          content: lastMessage.content,
          createdAt: lastMessage.createdAt,
          senderName: lastMessage.sender.name,
          isFromMe: lastMessage.senderId === user.id
        } : null,
        updatedAt: conversation.updatedAt
      }
    })

    return NextResponse.json(formattedConversations)
  } catch (error) {
    console.error('Error fetching conversations:', error)
    return NextResponse.json(
      { error: 'Failed to fetch conversations' },
      { status: 500 }
    )
  }
}

// POST - Create a new conversation or get existing one
export async function POST(request: NextRequest) {
  try {
    console.log('POST /api/conversations - Starting...')
    
    const session = await getServerSession(authOptions)
    console.log('Session:', session?.user?.email)
    
    if (!session?.user?.email) {
      console.log('No session found')
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await request.json()
    console.log('Request body:', body)
    const { otherUserId } = body

    if (!otherUserId) {
      console.log('No otherUserId provided')
      return NextResponse.json(
        { error: 'Other user ID is required' },
        { status: 400 }
      )
    }

    console.log('Finding current user...')
    const currentUser = await prisma.user.findUnique({
      where: { email: session.user.email }
    })
    console.log('Current user:', currentUser?.id, currentUser?.name)

    if (!currentUser) {
      console.log('Current user not found in database')
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    if (currentUser.id === otherUserId) {
      console.log('User trying to message themselves')
      return NextResponse.json(
        { error: 'Cannot start conversation with yourself' },
        { status: 400 }
      )
    }

    console.log('Checking for existing conversation...')
    // Check if conversation already exists
    let conversation = await prisma.conversation.findFirst({
      where: {
        OR: [
          { participant1: currentUser.id, participant2: otherUserId },
          { participant1: otherUserId, participant2: currentUser.id }
        ]
      }
    })
    console.log('Existing conversation:', conversation?.id)

    // Create new conversation if it doesn't exist
    if (!conversation) {
      console.log('Creating new conversation...')
      conversation = await prisma.conversation.create({
        data: {
          participant1: currentUser.id,
          participant2: otherUserId
        }
      })
      console.log('New conversation created:', conversation.id)
    }

    console.log('Returning conversation ID:', conversation.id)
    return NextResponse.json({ conversationId: conversation.id })
  } catch (error) {
    console.error('Error creating conversation:', error)
    console.error('Error details:', error.message, error.stack)
    return NextResponse.json(
      { error: 'Failed to create conversation', details: error.message },
      { status: 500 }
    )
  }
}
