import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

export type ImapAccountDocument = ImapAccount & Document;

@Schema({ timestamps: true })
export class ImapAccount {
  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  host: string;

  @Prop({ required: true })
  port: number;

  @Prop({ required: true })
  secure: boolean;

  @Prop({ required: true })
  authType: string;

  @Prop()
  username?: string;

  @Prop()
  password?: string;

  @Prop()
  clientId?: string;

  @Prop()
  clientSecret?: string;

  @Prop()
  refreshToken?: string;

  @Prop()
  accessToken?: string;

  @Prop()
  tokenExpiry?: Date;

  @Prop({ default: true })
  isActive: boolean;

  @Prop()
  lastSyncDate?: Date;

  @Prop({ type: Object })
  syncSettings: {
    pauseSync: boolean;
    syncFolders: string[];
    excludeFolders: string[];
    maxSyncDays: number;
  };

  @Prop({ type: Object })
  connectionPool: {
    maxConnections: number;
    idleTimeout: number;
    reconnectDelay: number;
  };
}

export const ImapAccountSchema = SchemaFactory.createForClass(ImapAccount);
