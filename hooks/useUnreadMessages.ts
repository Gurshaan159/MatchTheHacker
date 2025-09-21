import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

export function useUnreadMessages() {
  const { data: session, status } = useSession()
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)

  const fetchUnreadCount = async () => {
    if (status !== 'authenticated') {
      console.log('Not authenticated, setting unread count to 0')
      setUnreadCount(0)
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/messages/unread')
      
      if (response.ok) {
        const data = await response.json()
        setUnreadCount(data.unreadCount)
      } else {
        console.error('Failed to fetch unread count, status:', response.status)
      }
    } catch (error) {
      console.error('Error fetching unread count:', error)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (conversationId: string) => {
    try {
      const response = await fetch('/api/messages/unread', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ conversationId }),
      })

      if (response.ok) {
        // Refresh unread count after marking as read
        await fetchUnreadCount()
      } else {
        console.error('Failed to mark as read, status:', response.status)
      }
    } catch (error) {
      console.error('Error marking messages as read:', error)
    }
  }

  const refreshUnreadCount = () => {
    fetchUnreadCount()
  }

  useEffect(() => {
    fetchUnreadCount()

    // Poll for new messages every 30 seconds
    const interval = setInterval(fetchUnreadCount, 30000)

    return () => clearInterval(interval)
  }, [status])

  return {
    unreadCount,
    loading,
    markAsRead,
    refreshUnreadCount
  }
}
