export interface User {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface Email {
  _id: string;
  messageId: string;
  threadId?: string;
  from: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  date: Date;
  body: {
    text?: string;
    html?: string;
  };
  attachments: Array<{
    filename: string;
    contentType: string;
    size: number;
    cid?: string;
  }>;
  headers: Record<string, string | string[]>;
  flags: string[];
  folder: string;
  uid: number;
  imapAccount: string;
  esp?: string;
  serverAnalysis?: {
    receivedServers: string[];
    authenticationResults: Record<string, string | boolean>;
    securityHeaders: Record<string, string>;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface ImapAccount {
  _id: string;
  userId: string;
  email: string;
  host: string;
  port: number;
  secure: boolean;
  authType: string;
  username?: string;
  password?: string;
  isActive: boolean;
  lastSyncDate?: Date;
  syncSettings?: {
    pauseSync: boolean;
    syncFolders: string[];
    excludeFolders: string[];
    maxSyncDays: number;
  };
  connectionPool?: {
    maxConnections: number;
    idleTimeout: number;
    reconnectDelay: number;
  };
  // UI-specific properties that may not come from backend
  name?: string;
  user?: string;
  lastSync?: Date;
  syncStatus?: "idle" | "syncing" | "error";
  errorMessage?: string;
  folders?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SearchQuery {
  query?: string;
  folder?: string;
  from?: string;
  to?: string;
  subject?: string;
  dateFrom?: Date;
  dateTo?: Date;
  hasAttachments?: boolean;
  esp?: string;
  imapAccount?: string;
  page?: number;
  limit?: number;
}

export interface SearchResult {
  emails: Email[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Analytics {
  totalEmails: number;
  emailsByFolder: Record<string, number>;
  emailsByESP: Record<string, number>;
  emailsByDate: Array<{
    date: string;
    count: number;
  }>;
  topSenders: Array<{
    email: string;
    count: number;
  }>;
  attachmentStats: {
    totalEmails: number;
    totalSize: number;
    types: Record<string, number>;
  };
}
