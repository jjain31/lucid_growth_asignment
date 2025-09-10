# Email Processor Backend

A robust NestJS backend application for processing emails from multiple IMAP servers with real-time analytics and full-text search capabilities.

## Features

- **Multi-IMAP Support**: Connect to multiple email accounts simultaneously
- **Real-time Processing**: Process emails with analytics (ESP detection, time delta, server analysis)
- **Full-text Search**: MongoDB text search across all email content
- **Connection Pooling**: Efficient IMAP connection management
- **Authentication**: JWT-based authentication with multiple auth methods
- **Analytics**: Comprehensive email analytics and statistics
- **Folder Sync**: Maintain folder hierarchies and message flags

## Tech Stack

- **Framework**: NestJS
- **Database**: MongoDB with Mongoose
- **Email Processing**: IMAP, Mailparser
- **Authentication**: JWT, Passport
- **Search**: MongoDB Text Indexes

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation

1. Install dependencies:

```bash
npm install
```

2. Set up environment variables:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
MONGODB_URI=mongodb://localhost:27017/email-processor
PORT=3000
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h
```

3. Start MongoDB service

4. Run the application:

```bash
# Development
npm run start:dev

# Production build
npm run build
npm run start:prod
```

## API Endpoints

### Authentication

- `POST /auth/login` - User login

### Users

- `POST /users/register` - Register new user
- `GET /users/:id` - Get user profile
- `PUT /users/:id/preferences` - Update user preferences

### IMAP Accounts

- `POST /imap/accounts` - Add new IMAP account
- `GET /imap/accounts/:userId` - Get user's IMAP accounts
- `POST /imap/accounts/:accountId/test` - Test connection
- `POST /imap/accounts/:accountId/sync` - Sync emails
- `PUT /imap/accounts/:accountId/pause` - Pause sync
- `PUT /imap/accounts/:accountId/resume` - Resume sync
- `DELETE /imap/accounts/:accountId` - Delete account

### Emails

- `GET /emails` - Get emails (paginated)
- `GET /emails/:id` - Get specific email
- `GET /emails/search` - Search emails
- `GET /emails/full-text-search` - Full-text search
- `GET /emails/stats/:accountId` - Get email statistics

### Search

- `GET /search` - Full-text search
- `GET /search/advanced` - Advanced search with filters
- `GET /search/suggestions` - Search suggestions
- `GET /search/stats` - Search statistics

### Analytics

- `GET /analytics/:accountId` - Get analytics summary

## Project Structure

```
src/
├── auth/               # Authentication module
├── email/              # Email processing and management
├── imap/               # IMAP connection and synchronization
├── search/             # Search functionality
├── analytics/          # Email analytics and ESP detection
├── user/               # User management
├── common/             # Shared services and utilities
├── app.module.ts       # Main application module
└── main.ts             # Application bootstrap
```

## Database Schema

### Email Collection

- Message metadata (subject, from, to, dates)
- Message content (body, HTML, attachments)
- Analytics data (ESP, domain, time delta)
- Server analysis (TLS, certificates, open relay)
- Full-text search content

### IMAP Account Collection

- Connection details (host, port, credentials)
- Sync settings (folders, schedule, pause state)
- OAuth tokens and refresh logic

### User Collection

- User credentials and profile
- Preferences and settings

## Configuration

### Environment Variables

| Variable         | Description               | Default                                     |
| ---------------- | ------------------------- | ------------------------------------------- |
| `MONGODB_URI`    | MongoDB connection string | `mongodb://localhost:27017/email-processor` |
| `PORT`           | Server port               | `3000`                                      |
| `JWT_SECRET`     | JWT signing secret        | Required                                    |
| `JWT_EXPIRES_IN` | JWT expiration time       | `24h`                                       |

### IMAP Configuration

The application supports multiple authentication methods:

- **PLAIN/LOGIN**: Username and password
- **OAuth2**: Client credentials and refresh tokens

### MongoDB Indexes

The application automatically creates the following indexes:

- Text index on `subject`, `fullTextContent`, `from`
- Index on `accountId`, `messageId`, `receivedDate`
- Index on `senderDomain`, `esp`

## Development

### Running Tests

```bash
npm run test
```

### Code Style

```bash
npm run format
```

### Building

```bash
npm run build
```

## Deployment

1. Build the application:

```bash
npm run build
```

2. Set production environment variables

3. Start the application:

```bash
npm run start:prod
```

## API Documentation

The API follows RESTful conventions with JSON responses. All protected endpoints require a valid JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

### Error Responses

All endpoints return consistent error responses:

```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "Bad Request"
}
```

### Success Responses

Successful responses return data directly or with metadata:

```json
{
  "data": [...],
  "total": 100,
  "page": 1,
  "limit": 50
}
```

## License

MIT License
