import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

export type EmailDocument = Email & Document;

@Schema({ timestamps: true })
export class Email {
  @Prop({ required: true })
  messageId: string;

  @Prop({ required: true })
  subject: string;

  @Prop({ required: true })
  from: string;

  @Prop({ required: true })
  to: string[];

  @Prop()
  cc?: string[];

  @Prop()
  bcc?: string[];

  @Prop({ required: true })
  body: string;

  @Prop()
  htmlBody?: string;

  @Prop({ required: true })
  sentDate: Date;

  @Prop({ required: true })
  receivedDate: Date;

  @Prop()
  timeDelta: number;

  @Prop({ type: Object })
  headers: Record<string, any>;

  @Prop({ type: Object })
  flags: {
    seen: boolean;
    flagged: boolean;
    answered: boolean;
    deleted: boolean;
    draft: boolean;
  };

  @Prop()
  folderPath: string;

  @Prop()
  attachments: Array<{
    filename: string;
    contentType: string;
    size: number;
    contentId?: string;
  }>;

  @Prop()
  senderDomain: string;

  @Prop()
  esp: string;

  @Prop({ type: Object })
  serverAnalysis: {
    isOpenRelay: boolean;
    supportsTLS: boolean;
    hasValidCertificate: boolean;
    serverInfo: Record<string, any>;
  };

  @Prop()
  fullTextContent: string;

  @Prop()
  accountId: string;
}

export const EmailSchema = SchemaFactory.createForClass(Email);
