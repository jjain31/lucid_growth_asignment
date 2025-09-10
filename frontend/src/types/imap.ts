export interface ImapAccount {
  _id: string;
  userId: string;
  email: string;
  host: string;
  port: number;
  secure: boolean;
  authType: "PLAIN" | "LOGIN" | "OAUTH2";
  username?: string;
  password?: string;
  clientId?: string;
  clientSecret?: string;
  refreshToken?: string;
  accessToken?: string;
  tokenExpiry?: Date;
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
  createdAt?: Date;
  updatedAt?: Date;
}

// Additional properties for UI display
export interface ImapAccountDisplay extends ImapAccount {
  name: string;
  user: string;
  syncStatus: "idle" | "syncing" | "error";
  lastSync?: Date;
  folders: string[];
  errorMessage?: string;
}

export interface CreateImapAccountData {
  email: string;
  host: string;
  port: number;
  secure: boolean;
  authType: "PLAIN" | "LOGIN" | "OAUTH2";
  username?: string;
  password?: string;
  clientId?: string;
  clientSecret?: string;
  refreshToken?: string;
  syncSettings?: {
    pauseSync?: boolean;
    syncFolders?: string[];
    excludeFolders?: string[];
    maxSyncDays?: number;
  };
  connectionPool?: {
    maxConnections?: number;
    idleTimeout?: number;
    reconnectDelay?: number;
  };
}
