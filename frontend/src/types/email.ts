export interface Email {
  id: string;
  messageId: string;
  subject: string;
  from: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  body: string;
  htmlBody?: string;
  sentDate: Date;
  receivedDate: Date;
  timeDelta: number;
  headers: Record<string, string | string[]>;
  flags: {
    seen: boolean;
    flagged: boolean;
    answered: boolean;
    deleted: boolean;
    draft: boolean;
  };
  folderPath: string;
  attachments: Attachment[];
  senderDomain: string;
  esp: string;
  serverAnalysis: ServerAnalysis;
  fullTextContent: string;
  accountId: string;
}

export interface Attachment {
  filename: string;
  contentType: string;
  size: number;
  contentId?: string;
}

export interface ServerAnalysis {
  isOpenRelay: boolean;
  supportsTLS: boolean;
  hasValidCertificate: boolean;
  serverInfo: Record<string, string | number | boolean>;
}

export interface EmailSearchParams {
  accountId?: string;
  from?: string;
  subject?: string;
  body?: string;
  dateFrom?: string;
  dateTo?: string;
  esp?: string;
  senderDomain?: string;
  limit?: number;
}

export interface EmailStats {
  totalEmails: number;
  espStats: Array<{ _id: string; count: number }>;
  domainStats: Array<{ _id: string; count: number }>;
  avgTimeDelta: number;
}
