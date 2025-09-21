import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../../../lib/auth'
import { prisma } from '../../../../lib/prisma'

// GET - Get unread message count for current user
export async function GET() {
  try {
    console.log('GET /api/messages/unread - Starting...')
    
    const session = await getServerSession(authOptions)
    console.log('Session user:', session?.user?.email)
    
    if (!session?.user?.email) {
      console.log('No session found')
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })
    console.log('Found user:', user?.id, user?.name)

    if (!user) {
      console.log('User not found in database')
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    console.log('Counting unread messages...')
    // Count unread messages where the user is NOT the sender
    const unreadCount = await prisma.message.count({
      where: {
        isRead: false,
        senderId: {
          not: user.id
        },
        conversation: {
          OR: [
            { participant1: user.id },
            { participant2: user.id }
          ]
        }
      }
    })
    
    console.log('Unread count result:', unreadCount)
    return NextResponse.json({ unreadCount })
  } catch (error) {
    console.error('Error fetching unread count:', error)
    console.error('Error details:', error.message, error.stack)
    return NextResponse.json(
      { error: 'Failed to fetch unread count', details: error.message },
      { status: 500 }
    )
  }
}

// POST - Mark messages as read for a conversation
export async function POST(request: Request) {
  try {
    console.log('POST /api/messages/unread - Marking as read...')
    
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      console.log('No session found for mark as read')
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { conversationId } = await request.json()
    console.log('Marking conversation as read:', conversationId)

    if (!conversationId) {
      return NextResponse.json(
        { error: 'Conversation ID is required' },
        { status: 400 }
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

    console.log('Updating messages for user:', user.id)
    // Mark all messages in this conversation as read (except the user's own messages)
    const updateResult = await prisma.message.updateMany({
      where: {
        conversationId,
        isRead: false,
        senderId: {
          not: user.id
        }
      },
      data: {
        isRead: true
      }
    })
    
    console.log('Messages marked as read:', updateResult.count)
    return NextResponse.json({ success: true, markedAsRead: updateResult.count })
  } catch (error) {
    console.error('Error marking messages as read:', error)
    console.error('Error details:', error.message, error.stack)
    return NextResponse.json(
      { error: 'Failed to mark messages as read', details: error.message },
      { status: 500 }
    )
  }
}