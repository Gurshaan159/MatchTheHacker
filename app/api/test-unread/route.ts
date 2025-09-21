import { NextResponse } from 'next/server'

// Simple test endpoint
export async function GET() {
  console.log('TEST: /api/test-unread endpoint called')
  return NextResponse.json({ message: 'Test endpoint working', unreadCount: 5 })
}
