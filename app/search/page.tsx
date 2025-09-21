'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Navbar from '../../components/Navbar'
import AutocompleteInput from '../../components/AutocompleteInput'
import ProfileModal from '../../components/ProfileModal'
import { PRESET_SKILLS, PRESET_HACKATHONS } from '../../lib/constants'

interface UserProfile {
  id: string
  bio: string
  skills: string[]
  hackathons: string[]
  location: string
  github: string
  linkedin: string
  website: string
  user: {
    id: string
    name: string
    email: string
    image: string
  }
}

export default function Search() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [profiles, setProfiles] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [skillFilter, setSkillFilter] = useState('')
  const [hackathonFilter, setHackathonFilter] = useState('')
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null)
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    } else if (status === 'authenticated') {
      fetchProfiles()
    }
  }, [status, router])

  const fetchProfiles = async () => {
    try {
      const params = new URLSearchParams()
      if (skillFilter) params.append('skill', skillFilter)
      if (hackathonFilter) params.append('hackathon', hackathonFilter)
      
      const response = await fetch(`/api/users/search?${params}`)
      if (response.ok) {
        const data = await response.json()
        setProfiles(data)
      }
    } catch (error) {
      console.error('Error fetching profiles:', error)
    } finally {
      setLoading(false)
    }
  }

  const openProfileModal = (profile: UserProfile) => {
    setSelectedProfile(profile)
    setIsProfileModalOpen(true)
  }

  const handleStartChat = async (userId: string, userName: string) => {
    console.log('handleStartChat called with:', userId, userName)
    try {
      const response = await fetch('/api/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ otherUserId: userId }),
      })

      console.log('API response status:', response.status)
      
      if (response.ok) {
        const data = await response.json()
        console.log('API response data:', data)
        router.push(`/messages?conversation=${data.conversationId}`)
      } else {
        const errorData = await response.json()
        console.error('API error:', errorData)
        alert('Error: ' + (errorData.error || 'Failed to start conversation'))
      }
    } catch (error) {
      console.error('Error starting chat:', error)
      alert('Network error: ' + error.message)
    }
  }

  // No client-side filtering - all filtering happens on the server

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 bg-gray-200 rounded"></div>
              ))}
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
          <h1 className="text-3xl font-bold text-gray-900">Find People</h1>
          <p className="text-gray-600 mt-2">Connect with hackers attending the same hackathons</p>
        </div>

        {/* Search and Filters */}
        <div className="card mb-8">
          <div className="grid md:grid-cols-2 gap-4">
            <AutocompleteInput
              id="skillFilter"
              label="Filter by Skill"
              placeholder="Start typing to search skills..."
              value={skillFilter}
              onChange={setSkillFilter}
              options={PRESET_SKILLS}
            />
            
            <AutocompleteInput
              id="hackathonFilter"
              label="Filter by Hackathon"
              placeholder="Start typing to search hackathons..."
              value={hackathonFilter}
              onChange={setHackathonFilter}
              options={PRESET_HACKATHONS}
            />
          </div>
          
          <div className="mt-4">
            <button
              onClick={fetchProfiles}
              className="btn-primary"
            >
              Apply Filters
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map((profile) => (
            <div 
              key={profile.id} 
              className="card cursor-pointer hover:shadow-lg transition-shadow duration-200"
              onClick={() => openProfileModal(profile)}
            >
              <div className="flex items-start space-x-3 mb-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-primary-600 font-semibold text-lg">
                    {profile.user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{profile.user.name}</h3>
                  {profile.location && (
                    <p className="text-sm text-gray-600">{profile.location}</p>
                  )}
                </div>
              </div>

              {profile.bio && (
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {profile.bio}
                </p>
              )}

              {/* Hackathons */}
              {profile.hackathons.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Hackathons</h4>
                  <div className="flex flex-wrap gap-1">
                    {profile.hackathons.slice(0, 3).map((hackathon, index) => (
                      <span
                        key={index}
                        className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs"
                      >
                        {hackathon}
                      </span>
                    ))}
                    {profile.hackathons.length > 3 && (
                      <span className="text-xs text-gray-500">
                        +{profile.hackathons.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Skills */}
              {profile.skills.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Skills</h4>
                  <div className="flex flex-wrap gap-1">
                    {profile.skills.slice(0, 5).map((skill, index) => (
                      <span
                        key={index}
                        className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                    {profile.skills.length > 5 && (
                      <span className="text-xs text-gray-500">
                        +{profile.skills.length - 5} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Social Links */}
              <div className="flex space-x-2">
                {profile.github && (
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                    </svg>
                  </a>
                )}
                {profile.linkedin && (
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                    </svg>
                  </a>
                )}
                {profile.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {profiles.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No profiles found</h3>
            <p className="text-gray-600">Try adjusting your search criteria or check back later.</p>
          </div>
        )}
      </div>

      {/* Profile Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profile={selectedProfile ? {
          id: selectedProfile.user.id,
          name: selectedProfile.user.name,
          email: selectedProfile.user.email,
          bio: selectedProfile.bio,
          skills: selectedProfile.skills,
          hackathons: selectedProfile.hackathons,
          location: selectedProfile.location,
          github: selectedProfile.github,
          linkedin: selectedProfile.linkedin,
          website: selectedProfile.website
        } : null}
        onStartChat={handleStartChat}
      />
    </div>
  )
}
