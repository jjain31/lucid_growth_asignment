import { Injectable, Logger } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import * as Imap from "imap";
import { simpleParser } from "mailparser";
import { ImapAccount, ImapAccountDocument } from "./imap-account.schema";
import { EmailService } from "../email/email.service";
import { AnalyticsService } from "../analytics/analytics.service";

@Injectable()
export class ImapService {
  private readonly logger = new Logger(ImapService.name);
  private connectionPool: Map<string, Imap> = new Map();
  private syncLocks: Set<string> = new Set(); // Prevent concurrent syncs

  constructor(
    @InjectModel(ImapAccount.name)
    private imapAccountModel: Model<ImapAccountDocument>,
    private emailService: EmailService,
    private analyticsService: AnalyticsService
  ) {}

  async createAccount(accountData: Partial<ImapAccount>): Promise<ImapAccount> {
    const account = new this.imapAccountModel(accountData);
    return account.save();
  }

  async getAccounts(userId: string): Promise<ImapAccount[]> {
    return this.imapAccountModel.find({ userId, isActive: true }).exec();
  }

  async testConnection(accountId: string): Promise<boolean> {
    try {
      const account = await this.imapAccountModel.findById(accountId).exec();
      if (!account) return false;

      const imap = this.createImapConnection(account);

      return new Promise((resolve) => {
        imap.once("ready", () => {
          imap.end();
          resolve(true);
        });

        imap.once("error", () => {
          resolve(false);
        });

        imap.connect();
      });
    } catch (error) {
      this.logger.error(`Connection test failed: ${error.message}`);
      return false;
    }
  }

  async syncAccount(accountId: string): Promise<void> {
    // Check if sync is already in progress
    if (this.syncLocks.has(accountId)) {
      console.log(
        `Sync already in progress for account ${accountId}, skipping`
      );
      return;
    }

    this.syncLocks.add(accountId);

    try {
      console.log(`Looking for account with ID: ${accountId}`);
      const account = await this.imapAccountModel.findById(accountId).exec();

      if (!account) {
        console.error(`Account not found with ID: ${accountId}`);
        throw new Error(`Account not found with ID: ${accountId}`);
      }

      console.log(
        `Found account: ${account.email}, active: ${account.isActive}`
      );

      if (!account.isActive) {
        console.log(`Account ${accountId} is not active, skipping sync`);
        return;
      }

      if (account.syncSettings?.pauseSync) {
        console.log(`Sync is paused for account ${accountId}`);
        return;
      }

      console.log(`Creating IMAP connection for account: ${account.email}`);
      const imap = this.createImapConnection(account); // Don't use connection pool for sync

      console.log(`Starting folder sync for account: ${account.email}`);
      await this.syncFolders(imap, account);

      // Close the connection after sync
      if (imap.state !== "disconnected") {
        imap.end();
      }

      account.lastSyncDate = new Date();
      await account.save();

      console.log(`Sync completed successfully for account: ${account.email}`);
    } catch (error) {
      console.error(`Sync failed for account ${accountId}:`, error);
      this.logger.error(
        `Sync failed for account ${accountId}: ${error.message}`
      );
      throw error;
    } finally {
      this.syncLocks.delete(accountId);
    }
  }

  private createImapConnection(account: ImapAccount): Imap {
    try {
      console.log(`Creating IMAP connection for ${account.email}`);

      // Validate hostname format
      if (!account.host || !account.host.includes(".")) {
        throw new Error(
          `Invalid IMAP host '${account.host}'. Please use a valid hostname like 'imap.gmail.com'`
        );
      }

      const config: any = {
        user: account.username || account.email,
        host: account.host,
        port: account.port,
        tls: account.secure,
        tlsOptions: {
          rejectUnauthorized: false,
          servername: account.host, // Important for Gmail
        },
        authTimeout: 30000, // 30 seconds timeout
        connTimeout: 60000, // 60 seconds connection timeout
        keepalive: false,
      };

      // Gmail-specific configuration
      if (account.host.includes("gmail.com")) {
        config.tls = true; // Force TLS for Gmail
        config.port = config.port || 993; // Ensure correct port
      }

      console.log(
        `IMAP config: ${JSON.stringify({
          user: config.user,
          host: config.host,
          port: config.port,
          tls: config.tls,
        })}`
      );

      if (account.authType === "OAUTH2") {
        if (!account.accessToken) {
          throw new Error(`Access token is required for OAuth2 authentication`);
        }
        config.xoauth2 = account.accessToken;
        console.log(`Using OAuth2 authentication for ${account.email}`);
      } else {
        if (!account.password) {
          throw new Error(
            `Password is required for ${account.authType} authentication`
          );
        }
        config.password = account.password;
        console.log(
          `Using ${account.authType} authentication for ${account.email}`
        );
      }

      const imap = new Imap(config);
      console.log(`IMAP connection created successfully for ${account.email}`);
      return imap;
    } catch (error) {
      console.error(
        `Failed to create IMAP connection for ${account.email}:`,
        error
      );
      throw error;
    }
  }

  private getOrCreateConnection(accountId: string, account: ImapAccount): Imap {
    if (this.connectionPool.has(accountId)) {
      return this.connectionPool.get(accountId);
    }

    const imap = this.createImapConnection(account);
    this.connectionPool.set(accountId, imap);

    imap.once("error", () => {
      this.connectionPool.delete(accountId);
    });

    return imap;
  }

  private async syncFolders(imap: Imap, account: ImapAccount): Promise<void> {
    return new Promise((resolve, reject) => {
      console.log(`Setting up IMAP connection for ${account.email}`);

      imap.once("ready", async () => {
        try {
          console.log(`IMAP connection ready for ${account.email}`);
          const boxes = await this.getBoxes(imap);
          console.log(`Found ${boxes.length} folders for ${account.email}`);

          // Use default sync folders if not specified
          const syncFolders = account.syncSettings?.syncFolders || ["INBOX"];
          const excludeFolders = account.syncSettings?.excludeFolders || [];

          console.log(
            `Syncing folders: ${syncFolders.join(", ")} for ${account.email}`
          );

          for (const boxName of syncFolders) {
            if (excludeFolders.includes(boxName)) {
              console.log(`Skipping excluded folder: ${boxName}`);
              continue;
            }
            console.log(`Syncing folder: ${boxName} for ${account.email}`);
            await this.syncFolder(imap, account, boxName);
          }

          console.log(`All folders synced successfully for ${account.email}`);
          resolve();
        } catch (error) {
          console.error(
            `Error during folder sync for ${account.email}:`,
            error
          );
          reject(error);
        }
      });

      imap.once("error", (error) => {
        console.error(`IMAP connection error for ${account.email}:`, error);
        reject(error);
      });

      console.log(`Connecting to IMAP server for ${account.email}`);
      imap.connect();
    });
  }

  private async syncFolder(
    imap: Imap,
    account: ImapAccount,
    folderName: string
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      imap.openBox(folderName, false, async (err, box) => {
        if (err) {
          reject(err);
          return;
        }

        const searchCriteria = ["UNSEEN"];
        if (account.syncSettings.maxSyncDays) {
          const sinceDate = new Date();
          sinceDate.setDate(
            sinceDate.getDate() - account.syncSettings.maxSyncDays
          );
          searchCriteria.push("SINCE");
          searchCriteria.push(sinceDate.toDateString());
        }

        imap.search(searchCriteria, (searchErr, results) => {
          if (searchErr || !results.length) {
            resolve();
            return;
          }

          const fetch = imap.fetch(results, { bodies: "", struct: true });

          fetch.on("message", (msg, seqno) => {
            this.processMessage(msg, seqno, account, folderName);
          });

          fetch.once("error", reject);
          fetch.once("end", resolve);
        });
      });
    });
  }

  private async processMessage(
    msg: any,
    seqno: number,
    account: ImapAccount,
    folderName: string
  ): Promise<void> {
    let buffer = "";
    let attrs: any;

    msg.on("body", (stream: any) => {
      stream.on("data", (chunk: any) => {
        buffer += chunk.toString("utf8");
      });
    });

    msg.once("attributes", (a: any) => {
      attrs = a;
    });

    msg.once("end", async () => {
      try {
        const parsed = await simpleParser(buffer);

        const emailData = {
          messageId: parsed.messageId || `${(account as any)._id}-${seqno}`,
          subject: parsed.subject || "No Subject",
          from: this.extractEmailAddress(parsed.from) || "Unknown",
          to: this.extractEmailAddresses(parsed.to),
          cc: this.extractEmailAddresses(parsed.cc),
          body: parsed.text || "",
          htmlBody: parsed.html || "",
          sentDate: parsed.date || new Date(),
          receivedDate: new Date(),
          headers: parsed.headers,
          flags: {
            seen: attrs.flags.includes("\\Seen"),
            flagged: attrs.flags.includes("\\Flagged"),
            answered: attrs.flags.includes("\\Answered"),
            deleted: attrs.flags.includes("\\Deleted"),
            draft: attrs.flags.includes("\\Draft"),
          },
          folderPath: folderName,
          attachments:
            parsed.attachments?.map((att) => ({
              filename: att.filename,
              contentType: att.contentType,
              size: att.size,
              contentId: att.contentId,
            })) || [],
          accountId: (account as any)._id.toString(),
          fullTextContent: `${parsed.subject} ${parsed.text}`,
        };

        const analytics = await this.analyticsService.processEmail(parsed);
        Object.assign(emailData, analytics);

        await this.emailService.create(emailData);
      } catch (error) {
        this.logger.error(`Failed to process message: ${error.message}`);
      }
    });
  }

  private async getBoxes(imap: Imap): Promise<string[]> {
    return new Promise((resolve, reject) => {
      imap.getBoxes((err, boxes) => {
        if (err) {
          reject(err);
          return;
        }

        const extractBoxNames = (boxObj: any, prefix = ""): string[] => {
          let names: string[] = [];

          for (const [name, box] of Object.entries(boxObj)) {
            const boxData = box as any;
            const fullName = prefix
              ? `${prefix}${boxData.delimiter || "/"}${name}`
              : name;
            names.push(fullName);

            if (boxData.children) {
              names = names.concat(extractBoxNames(boxData.children, fullName));
            }
          }

          return names;
        };

        resolve(extractBoxNames(boxes));
      });
    });
  }

  async pauseSync(accountId: string): Promise<void> {
    await this.imapAccountModel
      .findByIdAndUpdate(accountId, { "syncSettings.pauseSync": true })
      .exec();
  }

  async resumeSync(accountId: string): Promise<void> {
    await this.imapAccountModel
      .findByIdAndUpdate(accountId, { "syncSettings.pauseSync": false })
      .exec();
  }

  async deleteAccount(accountId: string): Promise<void> {
    const connection = this.connectionPool.get(accountId);
    if (connection) {
      connection.end();
      this.connectionPool.delete(accountId);
    }

    await this.imapAccountModel
      .findByIdAndUpdate(accountId, { isActive: false })
      .exec();
  }

  async updateAccount(
    accountId: string,
    updateData: Partial<ImapAccount>
  ): Promise<ImapAccount> {
    const account = await this.imapAccountModel
      .findByIdAndUpdate(accountId, updateData, { new: true })
      .exec();

    if (!account) {
      throw new Error(`Account not found with ID: ${accountId}`);
    }

    return account;
  }

  private extractEmailAddress(address: any): string {
    if (!address) return "";
    if (typeof address === "string") return address;
    if (Array.isArray(address)) {
      return address.length > 0 ? this.extractEmailAddress(address[0]) : "";
    }
    if (address.address) return address.address;
    if (address.text) return address.text;
    return String(address);
  }

  private extractEmailAddresses(addresses: any): string[] {
    if (!addresses) return [];
    if (typeof addresses === "string") return [addresses];
    if (Array.isArray(addresses)) {
      return addresses
        .map((addr) => this.extractEmailAddress(addr))
        .filter(Boolean);
    }
    const extracted = this.extractEmailAddress(addresses);
    return extracted ? [extracted] : [];
  }
}
