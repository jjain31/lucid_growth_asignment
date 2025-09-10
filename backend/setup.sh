#!/bin/bash

echo "🚀 Setting up Email Processor Backend..."

echo "📦 Installing dependencies..."
npm install

echo "📄 Creating environment file..."
if [ ! -f .env ]; then
    cp .env .env.backup 2>/dev/null || true
    cat > .env << EOL
MONGODB_URI=mongodb://localhost:27017/email-processor
PORT=3000
JWT_SECRET=$(openssl rand -base64 32)
JWT_EXPIRES_IN=24h

# Gmail OAuth (replace with your values)
GMAIL_CLIENT_ID=your-gmail-client-id
GMAIL_CLIENT_SECRET=your-gmail-client-secret

# Outlook OAuth (replace with your values)  
OUTLOOK_CLIENT_ID=your-outlook-client-id
OUTLOOK_CLIENT_SECRET=your-outlook-client-secret

LOG_LEVEL=info
NODE_ENV=development
EOL
    echo "✅ Environment file created at .env"
else
    echo "⚠️  Environment file already exists"
fi

echo "🏗️  Building application..."
npm run build

echo "✅ Setup complete! Next steps:"
echo ""
echo "1. Start MongoDB service"
echo "2. Update .env with your OAuth credentials (if using Gmail/Outlook)"
echo "3. Run: npm run start:dev"
echo ""
echo "🌐 The server will be available at http://localhost:3000"
