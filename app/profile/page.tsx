'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import Navbar from '../../components/Navbar'
import MultiSelectAutocomplete from '../../components/MultiSelectAutocomplete'
import { PRESET_SKILLS, PRESET_HACKATHONS } from '../../lib/constants'

interface ProfileForm {
  bio: string
  skills: string[]
  hackathons: string[]
  location: string
  github: string
  linkedin: string
  website: string
}

export default function Profile() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<ProfileForm>({
    defaultValues: {
      bio: '',
      skills: [],
      hackathons: [],
      location: '',
      github: '',
      linkedin: '',
      website: ''
    }
  })

  const skillsInput = watch('skills')
  const hackathonsInput = watch('hackathons')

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
        setValue('bio', data.bio || '')
        setValue('skills', data.skills || [])
        setValue('hackathons', data.hackathons || [])
        setValue('location', data.location || '')
        setValue('github', data.github || '')
        setValue('linkedin', data.linkedin || '')
        setValue('website', data.website || '')
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data: ProfileForm) => {
    setSaving(true)
    setMessage('')

    // Debug: Log the form data being submitted
    console.log('Form data being submitted:', data)

    try {
      const response = await fetch('/api/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        setMessage('Profile updated successfully!')
      } else {
        const errorData = await response.json()
        console.error('API Error:', errorData)
        setMessage('Error updating profile: ' + (errorData.error || 'Unknown error'))
      }
    } catch (error) {
      console.error('Submit error:', error)
      setMessage('Error updating profile')
    } finally {
      setSaving(false)
    }
  }


  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Edit Profile</h1>
          <p className="text-gray-600 mt-2">Tell others about yourself and your hackathon interests</p>
        </div>

        {message && (
          <div className={`mb-6 px-4 py-3 rounded-lg ${
            message.includes('successfully') 
              ? 'bg-green-50 border border-green-200 text-green-700' 
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Basic Information</h2>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                  Bio
                </label>
                <textarea
                  id="bio"
                  {...register('bio')}
                  rows={4}
                  className="input-field"
                  placeholder="Tell us about yourself, your interests, and what you're looking for in hackathons..."
                />
              </div>

              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  id="location"
                  {...register('location')}
                  className="input-field"
                  placeholder="City, Country"
                />
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Skills</h2>
            
            <MultiSelectAutocomplete
              id="skills"
              label=""
              placeholder="Start typing to add skills (e.g., React, Python)..."
              selectedItems={skillsInput || []}
              onChange={(skills) => setValue('skills', skills, { shouldDirty: true, shouldValidate: true })}
              options={PRESET_SKILLS}
            />
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Upcoming Hackathons</h2>
            
            <MultiSelectAutocomplete
              id="hackathons"
              label=""
              placeholder="Start typing to add hackathons (e.g., TechCrunch Disrupt)..."
              selectedItems={hackathonsInput || []}
              onChange={(hackathons) => setValue('hackathons', hackathons, { shouldDirty: true, shouldValidate: true })}
              options={PRESET_HACKATHONS}
            />
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Social Links</h2>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="github" className="block text-sm font-medium text-gray-700 mb-1">
                  GitHub
                </label>
                <input
                  type="url"
                  id="github"
                  {...register('github')}
                  className="input-field"
                  placeholder="https://github.com/yourusername"
                />
              </div>

              <div>
                <label htmlFor="linkedin" className="block text-sm font-medium text-gray-700 mb-1">
                  LinkedIn
                </label>
                <input
                  type="url"
                  id="linkedin"
                  {...register('linkedin')}
                  className="input-field"
                  placeholder="https://linkedin.com/in/yourusername"
                />
              </div>

              <div>
                <label htmlFor="website" className="block text-sm font-medium text-gray-700 mb-1">
                  Personal Website
                </label>
                <input
                  type="url"
                  id="website"
                  {...register('website')}
                  className="input-field"
                  placeholder="https://yourwebsite.com"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
