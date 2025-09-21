import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

export function useSimpleNotifications() {
  const { data: session, status } = useSession()
  const [hasNewMessages, setHasNewMessages] = useState(false)

  useEffect(() => {
    if (status !== 'authenticated' || !session?.user?.email) {
      setHasNewMessages(false)
      return
    }

    checkForNewMessages()
    
    // Check for new messages every 30 seconds
    const interval = setInterval(checkForNewMessages, 30000)
    
    return () => clearInterval(interval)
  }, [status, session?.user?.email])

  const checkForNewMessages = async () => {
    if (status !== 'authenticated' || !session?.user?.email) return

    try {
      const response = await fetch('/api/conversations')
      if (response.ok) {
        const conversations = await response.json()
        
        if (conversations.length === 0) {
          setHasNewMessages(false)
          return
        }

        // Get the last time user visited messages
        const lastVisited = localStorage.getItem(`lastMessagesVisit_${session.user.email}`)
        const lastVisitTime = lastVisited ? new Date(lastVisited) : new Date(0)

        // Check if any conversation has been updated since last visit
        const hasUnreadConversations = conversations.some((conv: any) => {
          if (!conv.lastMessage) return false
          
          const messageTime = new Date(conv.lastMessage.createdAt)
          const isFromOtherUser = !conv.lastMessage.isFromMe
          
          return isFromOtherUser && messageTime > lastVisitTime
        })

        setHasNewMessages(hasUnreadConversations)
      }
    } catch (error) {
      console.error('Error checking for new messages:', error)
      setHasNewMessages(false)
    }
  }

  const markMessagesAsViewed = () => {
    if (session?.user?.email) {
      localStorage.setItem(`lastMessagesVisit_${session.user.email}`, new Date().toISOString())
      setHasNewMessages(false)
    }
  }

  const refreshNotifications = () => {
    checkForNewMessages()
  }

  return {
    hasNewMessages,
    markMessagesAsViewed,
    refreshNotifications
  }
}
