import { Injectable, OnModuleInit } from "@nestjs/common";
import { InjectConnection } from "@nestjs/mongoose";
import { Connection } from "mongoose";

@Injectable()
export class DatabaseService implements OnModuleInit {
  constructor(@InjectConnection() private connection: Connection) {}

  async onModuleInit() {
    await this.createIndexes();
  }

  private async createIndexes() {
    try {
      const db = this.connection.db;

      await db.collection("emails").createIndex({
        subject: "text",
        fullTextContent: "text",
        from: "text",
      });

      await db.collection("emails").createIndex({ accountId: 1 });
      await db.collection("emails").createIndex({ messageId: 1 });
      await db.collection("emails").createIndex({ receivedDate: -1 });
      await db.collection("emails").createIndex({ senderDomain: 1 });
      await db.collection("emails").createIndex({ esp: 1 });

      console.log("Database indexes created successfully");
    } catch (error) {
      console.error("Error creating indexes:", error);
    }
  }
}
