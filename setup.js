const fs = require('fs');
const path = require('path');

// Create .env.local file if it doesn't exist
const envPath = path.join(__dirname, '.env.local');
const envExamplePath = path.join(__dirname, 'env.example');

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ Created .env.local from env.example');
  } else {
    const envContent = `# NextAuth.js
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Database
DATABASE_URL="file:./dev.db"`;
    
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Created .env.local file');
  }
} else {
  console.log('ℹ️  .env.local already exists');
}

console.log('\n🚀 Setup complete! Next steps:');
console.log('1. Update NEXTAUTH_SECRET in .env.local');
console.log('2. Run: npm run db:push');
console.log('3. Run: npm run dev');
console.log('4. Open: http://localhost:3000');
