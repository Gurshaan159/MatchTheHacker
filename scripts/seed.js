const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Create sample users with profiles
  const users = [
    {
      name: 'Alex Chen',
      email: 'alex.chen@email.com',
      password: await bcrypt.hash('password123', 12),
      profile: {
        bio: 'Full-stack developer passionate about AI and machine learning. Love building innovative solutions at hackathons!',
        skills: ['React', 'Node.js', 'Python', 'TensorFlow', 'PostgreSQL'],
        hackathons: ['TechCrunch Disrupt 2024', 'MLH Local Hack Day', 'AI Hackathon NYC'],
        location: 'San Francisco, CA',
        github: 'https://github.com/alexchen',
        linkedin: 'https://linkedin.com/in/alexchen',
        website: 'https://alexchen.dev'
      }
    },
    {
      name: 'Sarah Johnson',
      email: 'sarah.johnson@email.com',
      password: await bcrypt.hash('password123', 12),
      profile: {
        bio: 'Frontend developer and UI/UX designer. I create beautiful, user-friendly interfaces and love collaborative coding!',
        skills: ['React', 'TypeScript', 'Figma', 'CSS', 'JavaScript', 'Vue.js'],
        hackathons: ['TechCrunch Disrupt 2024', 'HackMIT', 'DeveloperWeek Hackathon'],
        location: 'New York, NY',
        github: 'https://github.com/sarahjohnson',
        linkedin: 'https://linkedin.com/in/sarahjohnson',
        website: 'https://sarahjohnson.design'
      }
    },
    {
      name: 'Marcus Williams',
      email: 'marcus.williams@email.com',
      password: await bcrypt.hash('password123', 12),
      profile: {
        bio: 'Backend engineer specializing in scalable systems and DevOps. Always excited to tackle complex technical challenges!',
        skills: ['Node.js', 'Docker', 'Kubernetes', 'AWS', 'MongoDB', 'GraphQL'],
        hackathons: ['MLH Local Hack Day', 'NASA Space Apps Challenge', 'AngelHack Global'],
        location: 'Austin, TX',
        github: 'https://github.com/marcuswilliams',
        linkedin: 'https://linkedin.com/in/marcuswilliams'
      }
    },
    {
      name: 'Priya Patel',
      email: 'priya.patel@email.com',
      password: await bcrypt.hash('password123', 12),
      profile: {
        bio: 'Data scientist and machine learning engineer. I love turning data into insights and building predictive models!',
        skills: ['Python', 'TensorFlow', 'Pandas', 'Scikit-learn', 'SQL', 'R'],
        hackathons: ['AI Hackathon NYC', 'TechCrunch Disrupt 2024', 'Data Science Bowl'],
        location: 'Seattle, WA',
        github: 'https://github.com/priyapatel',
        linkedin: 'https://linkedin.com/in/priyapatel'
      }
    },
    {
      name: 'David Kim',
      email: 'david.kim@email.com',
      password: await bcrypt.hash('password123', 12),
      profile: {
        bio: 'Mobile app developer with expertise in React Native and Flutter. Love creating smooth user experiences on mobile!',
        skills: ['React Native', 'Flutter', 'Dart', 'Swift', 'Kotlin', 'Firebase'],
        hackathons: ['HackMIT', 'MLH Local Hack Day', 'Mobile Dev Challenge'],
        location: 'Los Angeles, CA',
        github: 'https://github.com/davidkim',
        linkedin: 'https://linkedin.com/in/davidkim',
        website: 'https://davidkim.dev'
      }
    },
    {
      name: 'Emma Rodriguez',
      email: 'emma.rodriguez@email.com',
      password: await bcrypt.hash('password123', 12),
      profile: {
        bio: 'Cybersecurity specialist and ethical hacker. Passionate about building secure applications and protecting user data!',
        skills: ['Cybersecurity', 'Penetration Testing', 'Python', 'Linux', 'Network Security'],
        hackathons: ['DEF CON CTF', 'NASA Space Apps Challenge', 'Cybersecurity Hackathon'],
        location: 'Washington, DC',
        github: 'https://github.com/emmarodriguez',
        linkedin: 'https://linkedin.com/in/emmarodriguez'
      }
    },
    {
      name: 'Jake Thompson',
      email: 'jake.thompson@email.com',
      password: await bcrypt.hash('password123', 12),
      profile: {
        bio: 'Game developer and creative coder. I build interactive experiences and love experimenting with new technologies!',
        skills: ['Unity', 'C#', 'JavaScript', 'Three.js', 'Blender', 'WebGL'],
        hackathons: ['Global Game Jam', 'AngelHack Global', 'Creative Coding Hackathon'],
        location: 'Portland, OR',
        github: 'https://github.com/jakethompson',
        linkedin: 'https://linkedin.com/in/jakethompson',
        website: 'https://jakethompson.games'
      }
    },
    {
      name: 'Aisha Hassan',
      email: 'aisha.hassan@email.com',
      password: await bcrypt.hash('password123', 12),
      profile: {
        bio: 'Blockchain developer and DeFi enthusiast. Building the future of decentralized applications one smart contract at a time!',
        skills: ['Solidity', 'Web3.js', 'Ethereum', 'Smart Contracts', 'JavaScript', 'React'],
        hackathons: ['ETHGlobal Hackathon', 'Blockchain Week NYC', 'DeFi Summit Challenge'],
        location: 'Miami, FL',
        github: 'https://github.com/aishahassan',
        linkedin: 'https://linkedin.com/in/aishahassan'
      }
    }
  ]

  // Create users and their profiles
  for (const userData of users) {
    const { profile, ...userInfo } = userData
    
    const user = await prisma.user.create({
      data: {
        ...userInfo,
        profile: {
          create: {
            ...profile,
            skills: JSON.stringify(profile.skills),
            hackathons: JSON.stringify(profile.hackathons)
          }
        }
      },
      include: {
        profile: true
      }
    })

    console.log(`✅ Created user: ${user.name}`)
  }

  console.log('🎉 Database seeding completed!')
  console.log('\n📋 Sample users created:')
  console.log('- Alex Chen (AI/ML focus)')
  console.log('- Sarah Johnson (Frontend/UI)')
  console.log('- Marcus Williams (Backend/DevOps)')
  console.log('- Priya Patel (Data Science)')
  console.log('- David Kim (Mobile Dev)')
  console.log('- Emma Rodriguez (Cybersecurity)')
  console.log('- Jake Thompson (Game Dev)')
  console.log('- Aisha Hassan (Blockchain)')
  console.log('\n🔍 Now you can search for people by hackathons and skills!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
