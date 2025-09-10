import {
  IsString,
  IsArray,
  IsOptional,
  IsDate,
  IsObject,
  IsNumber,
} from "class-validator";
import { Type } from "class-transformer";

export class CreateEmailDto {
  @IsString()
  messageId: string;

  @IsString()
  subject: string;

  @IsString()
  from: string;

  @IsArray()
  @IsString({ each: true })
  to: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  cc?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  bcc?: string[];

  @IsString()
  body: string;

  @IsOptional()
  @IsString()
  htmlBody?: string;

  @IsDate()
  @Type(() => Date)
  sentDate: Date;

  @IsDate()
  @Type(() => Date)
  receivedDate: Date;

  @IsOptional()
  @IsNumber()
  timeDelta?: number;

  @IsOptional()
  @IsObject()
  headers?: Record<string, any>;

  @IsOptional()
  @IsObject()
  flags?: {
    seen: boolean;
    flagged: boolean;
    answered: boolean;
    deleted: boolean;
    draft: boolean;
  };

  @IsOptional()
  @IsString()
  folderPath?: string;

  @IsOptional()
  @IsArray()
  attachments?: Array<{
    filename: string;
    contentType: string;
    size: number;
    contentId?: string;
  }>;

  @IsOptional()
  @IsString()
  senderDomain?: string;

  @IsOptional()
  @IsString()
  esp?: string;

  @IsOptional()
  @IsObject()
  serverAnalysis?: {
    isOpenRelay: boolean;
    supportsTLS: boolean;
    hasValidCertificate: boolean;
    serverInfo: Record<string, any>;
  };

  @IsOptional()
  @IsString()
  fullTextContent?: string;

  @IsString()
  accountId: string;
}
