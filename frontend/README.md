# Email Manager Frontend

A modern React frontend built with Next.js 15 for managing emails across multiple IMAP servers.

## Features

- 🔐 **Authentication**: JWT-based login/register with secure token management
- 📧 **Email Management**: View, search, and organize emails from multiple accounts
- 📊 **Analytics Dashboard**: Email statistics, ESP detection, and usage insights
- 🔍 **Advanced Search**: Full-text search with filtering capabilities
- ⚙️ **IMAP Account Management**: Add, configure, and sync multiple email accounts
- 📱 **Responsive Design**: Mobile-friendly interface with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **UI**: React 18, Tailwind CSS
- **State Management**: React Context API, TanStack React Query
- **HTTP Client**: Axios with interceptors
- **Forms**: React Hook Form with Zod validation
- **TypeScript**: Full type safety throughout the application

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Backend API running on http://localhost:3001

### Installation

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── dashboard/         # Dashboard page
│   ├── login/            # Login page
│   ├── register/         # Register page
│   └── page.tsx          # Home page
├── components/            # Reusable components
│   ├── auth/             # Authentication components
│   └── dashboard/        # Dashboard components
├── contexts/             # React contexts
│   └── AuthContext.tsx   # Authentication context
├── lib/                  # Utility libraries
│   ├── api.ts           # Axios configuration
│   └── utils.ts         # Helper functions
├── services/            # API service layer
│   ├── auth.ts          # Authentication API
│   ├── email.ts         # Email API
│   ├── imap.ts          # IMAP accounts API
│   └── search.ts        # Search API
└── types/               # TypeScript type definitions
    └── index.ts         # Shared types
```

## Key Components

### Authentication

- `LoginForm`: User login with email/password
- `RegisterForm`: User registration
- `AuthContext`: Global authentication state management

### Dashboard

- `Dashboard`: Main dashboard container
- `Sidebar`: Navigation sidebar
- `EmailList`: Email browsing with pagination
- `AnalyticsDashboard`: Email statistics and charts
- `ImapAccounts`: IMAP account management
- `SearchInterface`: Advanced email search

## API Integration

The frontend communicates with the NestJS backend through a structured API layer:

- **Authentication**: JWT token-based auth with automatic token refresh
- **Email Operations**: Search, fetch, and filter emails
- **IMAP Management**: Account creation, sync, and monitoring
- **Analytics**: Dashboard statistics and insights

## Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript compiler

## Features Overview

### Email Management

- View emails from multiple IMAP accounts
- Full-text search across all emails
- Filter by folder, sender, date range
- Email detail view with attachments
- ESP (Email Service Provider) detection

### Analytics

- Total email counts and statistics
- Email distribution by folder and ESP
- Top senders analysis
- Attachment statistics
- Email timeline visualization

### IMAP Accounts

- Add multiple email accounts
- Test connection before saving
- Real-time sync status monitoring
- Account management and configuration

### Search & Navigation

- Quick search with instant results
- Advanced search with multiple filters
- Folder-based browsing
- Responsive pagination

## Development Notes

- Built with TypeScript for type safety
- Uses React 18 features including concurrent rendering
- Implements proper error boundaries and loading states
- Responsive design following mobile-first principles
- Comprehensive API error handling and retry logic

## Security Features

- JWT token management with automatic refresh
- Secure API communication with interceptors
- Input validation on all forms
- XSS protection through React's built-in escaping
