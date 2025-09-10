import {
  IsString,
  IsNumber,
  IsBoolean,
  IsOptional,
  IsEmail,
  IsIn,
  Matches,
} from "class-validator";

export class CreateImapAccountDto {
  @IsOptional()
  @IsString()
  userId?: string;

  @IsEmail()
  email: string;

  @IsString()
  @Matches(/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, {
    message:
      "Host must be a valid hostname (e.g., imap.gmail.com, outlook.office365.com)",
  })
  host: string;

  @IsNumber()
  port: number;

  @IsBoolean()
  secure: boolean;

  @IsString()
  @IsIn(["PLAIN", "LOGIN", "OAUTH2"])
  authType: string;

  @IsOptional()
  @IsString()
  username?: string;

  @IsOptional()
  @IsString()
  password?: string;

  @IsOptional()
  @IsString()
  clientId?: string;

  @IsOptional()
  @IsString()
  clientSecret?: string;

  @IsOptional()
  @IsString()
  refreshToken?: string;

  @IsOptional()
  syncSettings?: {
    pauseSync?: boolean;
    syncFolders?: string[];
    excludeFolders?: string[];
    maxSyncDays?: number;
  };

  @IsOptional()
  connectionPool?: {
    maxConnections?: number;
    idleTimeout?: number;
    reconnectDelay?: number;
  };
}
