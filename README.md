# Hackathon Network

A full-stack web application that connects developers attending hackathons. Users can create profiles, list their skills and upcoming hackathons, and find teammates with similar interests.

## Features

- **User Authentication**: Secure signup and login with NextAuth.js
- **Profile Management**: Create and edit detailed profiles with bio, skills, and hackathon interests
- **Smart Matching**: Find people attending the same hackathons with matching skills
- **Search & Filter**: Advanced search functionality to find the perfect teammates
- **Modern UI**: Beautiful, responsive design with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite with Prisma ORM
- **Authentication**: NextAuth.js
- **Styling**: Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone and install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp env.example .env.local
   ```
   
   Update `.env.local` with your values:
   ```
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your-secret-key-here
   DATABASE_URL="file:./dev.db"
   ```

3. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Usage

1. **Sign Up**: Create a new account with your email and password
2. **Create Profile**: Add your bio, skills, and upcoming hackathons
3. **Find People**: Use the search page to find teammates with matching interests
4. **Connect**: View profiles and connect with fellow hackers

## Database Schema

The application uses the following main models:

- **User**: Basic user information and authentication
- **Profile**: Extended user profile with skills, hackathons, and social links
- **Account/Session**: NextAuth.js authentication tables

## API Endpoints

- `POST /api/auth/signup` - User registration
- `GET/POST /api/profile` - Profile management
- `GET /api/users/search` - Search for users with filters

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License
