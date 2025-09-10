@echo off
echo 🚀 Setting up Email Processor Backend...

echo 📦 Installing dependencies...
call npm install

echo 📄 Creating environment file...
if not exist .env (
    echo MONGODB_URI=mongodb://localhost:27017/email-processor > .env
    echo PORT=3000 >> .env
    echo JWT_SECRET=your-super-secret-jwt-key-change-this-in-production >> .env
    echo JWT_EXPIRES_IN=24h >> .env
    echo. >> .env
    echo # Gmail OAuth ^(replace with your values^) >> .env
    echo GMAIL_CLIENT_ID=your-gmail-client-id >> .env
    echo GMAIL_CLIENT_SECRET=your-gmail-client-secret >> .env
    echo. >> .env
    echo # Outlook OAuth ^(replace with your values^) >> .env
    echo OUTLOOK_CLIENT_ID=your-outlook-client-id >> .env
    echo OUTLOOK_CLIENT_SECRET=your-outlook-client-secret >> .env
    echo. >> .env
    echo LOG_LEVEL=info >> .env
    echo NODE_ENV=development >> .env
    echo ✅ Environment file created at .env
) else (
    echo ⚠️  Environment file already exists
)

echo 🏗️  Building application...
call npm run build

echo.
echo ✅ Setup complete! Next steps:
echo.
echo 1. Start MongoDB service
echo 2. Update .env with your OAuth credentials ^(if using Gmail/Outlook^)
echo 3. Run: npm run start:dev
echo.
echo 🌐 The server will be available at http://localhost:3000

pause
