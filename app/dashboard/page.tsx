'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Navbar from '@/components/Navbar'

interface Profile {
  id: string
  bio: string
  skills: string[]
  hackathons: string[]
  location: string
  github: string
  linkedin: string
  website: string
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    } else if (status === 'authenticated') {
      fetchProfile()
    }
  }, [status, router])

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/profile')
      if (response.ok) {
        const data = await response.json()
        setProfile(data)
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="h-64 bg-gray-200 rounded"></div>
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back, {session?.user?.name}!</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Profile Status Card */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Your Profile</h2>
            {profile ? (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Profile Complete</span>
                </div>
                <p className="text-sm text-gray-600">
                  You have {profile.skills.length} skills and {profile.hackathons.length} hackathons listed.
                </p>
                <Link href="/profile" className="btn-primary text-sm">
                  Edit Profile
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Profile Incomplete</span>
                </div>
                <p className="text-sm text-gray-600">
                  Complete your profile to start connecting with other hackers.
                </p>
                <Link href="/profile" className="btn-primary text-sm">
                  Create Profile
                </Link>
              </div>
            )}
          </div>

          {/* Quick Actions Card */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link href="/search" className="block w-full btn-secondary text-center">
                Find People
              </Link>
              <Link href="/profile" className="block w-full btn-secondary text-center">
                Update Profile
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        {profile && (
          <div className="mt-8">
            <div className="card">
              <h2 className="text-xl font-semibold mb-4">Your Hackathons</h2>
              {profile.hackathons.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {profile.hackathons.map((hackathon, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-medium text-gray-900">{hackathon}</h3>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600">No hackathons added yet. <Link href="/profile" className="text-primary-600 hover:text-primary-700">Add some hackathons</Link> to find teammates!</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
