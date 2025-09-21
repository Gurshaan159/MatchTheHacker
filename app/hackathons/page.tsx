'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Navbar from '../../components/Navbar'
import CreateHackathonModal from '../../components/CreateHackathonModal'
import { PRESET_HACKATHONS } from '../../lib/constants'

interface HackathonInfo {
  name: string
  description: string
  date: string
  location: string
  website?: string
  category: string
}

// Extended hackathon information
const HACKATHON_DETAILS: HackathonInfo[] = [
  {
    name: 'TechCrunch Disrupt 2024',
    description: 'The ultimate startup competition bringing together the most innovative minds in tech.',
    date: 'October 28-30, 2024',
    location: 'San Francisco, CA',
    website: 'https://techcrunch.com/events/disrupt-2024/',
    category: 'Startup'
  },
  {
    name: 'HackMIT',
    description: 'MIT\'s premier hackathon where students build, break, and innovate.',
    date: 'September 14-15, 2024',
    location: 'Cambridge, MA',
    website: 'https://hackmit.org/',
    category: 'University'
  },
  {
    name: 'MLH Local Hack Day',
    description: 'A global day of hacking where communities come together to learn and build.',
    date: 'December 7, 2024',
    location: 'Multiple Locations',
    website: 'https://localhackday.mlh.io/',
    category: 'Community'
  },
  {
    name: 'NASA Space Apps Challenge',
    description: 'International hackathon focused on space exploration and Earth science.',
    date: 'October 5-6, 2024',
    location: 'Global (Virtual & In-Person)',
    website: 'https://spaceappschallenge.org/',
    category: 'Space & Science'
  },
  {
    name: 'AI Hackathon NYC',
    description: 'Build the next generation of AI applications in the heart of New York.',
    date: 'November 15-17, 2024',
    location: 'New York, NY',
    category: 'AI/ML'
  },
  {
    name: 'ETHGlobal Hackathon',
    description: 'The world\'s largest Ethereum hackathon series for blockchain developers.',
    date: 'December 1-3, 2024',
    location: 'Multiple Cities',
    website: 'https://ethglobal.com/',
    category: 'Blockchain'
  },
  {
    name: 'Global Game Jam',
    description: 'The world\'s largest game creation event where developers create games in 48 hours.',
    date: 'January 26-28, 2025',
    location: 'Global',
    website: 'https://globalgamejam.org/',
    category: 'Gaming'
  },
  {
    name: 'DeveloperWeek Hackathon',
    description: 'The world\'s largest developer expo and conference series.',
    date: 'February 12-14, 2025',
    location: 'San Francisco, CA',
    website: 'https://developerweek.com/',
    category: 'General Tech'
  }
]

export default function Hackathons() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [userHackathons, setUserHackathons] = useState<string[]>([])
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [hackathons, setHackathons] = useState<HackathonInfo[]>([])
  const [loadingHackathons, setLoadingHackathons] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin')
    } else if (status === 'authenticated') {
      fetchUserProfile()
      fetchHackathons()
    }
  }, [status, router])

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/profile')
      if (response.ok) {
        const data = await response.json()
        setUserHackathons(data.hackathons || [])
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    }
  }

  const fetchHackathons = async () => {
    try {
      setLoadingHackathons(true)
      const response = await fetch('/api/hackathons')
      if (response.ok) {
        const dbHackathons = await response.json()
        
        // Convert database format to display format
        const formattedHackathons: HackathonInfo[] = dbHackathons.map((h: any) => ({
          name: h.name,
          description: h.description || 'No description available',
          date: h.startDate ? new Date(h.startDate).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          }) : 'Date TBD',
          location: h.location || 'Location TBD',
          website: h.website,
          category: 'Community' // Default category for user-created hackathons
        }))

        // Combine with hardcoded hackathons
        setHackathons([...HACKATHON_DETAILS, ...formattedHackathons])
      }
    } catch (error) {
      console.error('Error fetching hackathons:', error)
      // Fallback to hardcoded data
      setHackathons(HACKATHON_DETAILS)
    } finally {
      setLoadingHackathons(false)
    }
  }

  const categories = ['All', 'Startup', 'University', 'AI/ML', 'Blockchain', 'Gaming', 'Community', 'Space & Science', 'General Tech']

  const filteredHackathons = selectedCategory === 'All' 
    ? hackathons 
    : hackathons.filter(hackathon => hackathon.category === selectedCategory)

  const isUserRegistered = (hackathonName: string) => {
    return userHackathons.includes(hackathonName)
  }

  const handleHackathonCreated = async (hackathon: any) => {
    try {
      // Refresh hackathons list to show the new one
      await fetchHackathons()
      
      // Refresh user profile to show it's been added to their list
      await fetchUserProfile()
      
      // Show success message
      router.push('/hackathons?message=hackathon-created')
    } catch (error) {
      console.error('Error after creating hackathon:', error)
    }
  }

  if (status === 'loading') {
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
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Discover Hackathons</h1>
            <p className="text-gray-600 mt-2">Find your next hackathon adventure and connect with fellow hackers</p>
          </div>
          <div className="mt-4 sm:mt-0">
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="btn-primary flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Create New Hackathon</span>
            </button>
          </div>
        </div>

        {/* Category Filter */}
        <div className="card mb-8">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedCategory === category
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Hackathon Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHackathons.map((hackathon, index) => (
            <div key={index} className="card relative">
              {isUserRegistered(hackathon.name) && (
                <div className="absolute top-4 right-4">
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                    ✓ Attending
                  </span>
                </div>
              )}
              
              <div className="mb-4">
                <span className="bg-primary-100 text-primary-800 px-2 py-1 rounded text-xs font-medium">
                  {hackathon.category}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {hackathon.name}
              </h3>

              <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                {hackathon.description}
              </p>

              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-500">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {hackathon.date}
                </div>
                <div className="flex items-center text-sm text-gray-500">
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {hackathon.location}
                </div>
              </div>

              <div className="flex space-x-2">
                {hackathon.website && (
                  <a
                    href={hackathon.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary text-sm flex-1 text-center"
                  >
                    Learn More
                  </a>
                )}
                <button
                  onClick={() => router.push('/profile')}
                  className="btn-secondary text-sm flex-1"
                >
                  {isUserRegistered(hackathon.name) ? 'Update Profile' : 'Add to Profile'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredHackathons.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No hackathons found</h3>
            <p className="text-gray-600">Try selecting a different category.</p>
          </div>
        )}
      </div>

      {/* Create Hackathon Modal */}
      <CreateHackathonModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={handleHackathonCreated}
      />
    </div>
  )
}
