import { Injectable, Logger } from "@nestjs/common";
import * as dns from "dns";
import * as tls from "tls";
import { promisify } from "util";

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);
  private dnsResolve = promisify(dns.resolve);
  private dnsResolveMx = promisify(dns.resolveMx);

  async processEmail(parsedEmail: any) {
    const fromAddress = this.extractEmailAddress(parsedEmail.from);
    const senderDomain = this.extractDomain(fromAddress);
    const timeDelta = this.calculateTimeDelta(parsedEmail.date, new Date());
    const esp = await this.detectESP(senderDomain, parsedEmail.headers);
    const serverAnalysis = await this.analyzeMailServer(senderDomain);

    return {
      senderDomain,
      timeDelta,
      esp,
      serverAnalysis,
    };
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

  private extractDomain(email: string): string {
    const match = email.match(/@([^>]+)/);
    return match ? match[1].trim() : "";
  }

  private calculateTimeDelta(sentDate: Date, receivedDate: Date): number {
    if (!sentDate || !receivedDate) return 0;
    return Math.abs(receivedDate.getTime() - sentDate.getTime());
  }

  private async detectESP(domain: string, headers: any): Promise<string> {
    const headerStr = JSON.stringify(headers).toLowerCase();

    const espPatterns = {
      Gmail: ["gmail", "google"],
      Outlook: ["outlook", "hotmail", "live.com", "microsoft"],
      Yahoo: ["yahoo", "ymail"],
      SendGrid: ["sendgrid"],
      Mailchimp: ["mailchimp", "mcsv.net"],
      "Amazon SES": ["amazonses", "amazonaws"],
      Mandrill: ["mandrill"],
      Postmark: ["postmark"],
      SparkPost: ["sparkpost"],
      Mailgun: ["mailgun"],
      "Constant Contact": ["constantcontact"],
      "Campaign Monitor": ["createsend"],
      iContact: ["icontact"],
      GetResponse: ["getresponse"],
      AWeber: ["aweber"],
    };

    for (const [esp, patterns] of Object.entries(espPatterns)) {
      for (const pattern of patterns) {
        if (headerStr.includes(pattern) || domain.includes(pattern)) {
          return esp;
        }
      }
    }

    try {
      const mxRecords = await this.dnsResolveMx(domain);
      const mxDomain = mxRecords[0]?.exchange.toLowerCase();

      for (const [esp, patterns] of Object.entries(espPatterns)) {
        for (const pattern of patterns) {
          if (mxDomain?.includes(pattern)) {
            return esp;
          }
        }
      }
    } catch (error) {
      this.logger.warn(`Failed to resolve MX for ${domain}: ${error.message}`);
    }

    return "Unknown";
  }

  private async analyzeMailServer(domain: string): Promise<any> {
    const analysis = {
      isOpenRelay: false,
      supportsTLS: false,
      hasValidCertificate: false,
      serverInfo: {},
    };

    try {
      const mxRecords = await this.dnsResolveMx(domain);
      if (!mxRecords.length) return analysis;

      const primaryMx = mxRecords[0].exchange;
      analysis.serverInfo = { primaryMx, mxRecords };

      analysis.supportsTLS = await this.checkTLSSupport(primaryMx, 25);

      if (analysis.supportsTLS) {
        analysis.hasValidCertificate = await this.checkCertificateValidity(
          primaryMx,
          465
        );
      }

      analysis.isOpenRelay = await this.checkOpenRelay(primaryMx);
    } catch (error) {
      this.logger.error(
        `Server analysis failed for ${domain}: ${error.message}`
      );
    }

    return analysis;
  }

  private async checkTLSSupport(host: string, port: number): Promise<boolean> {
    return new Promise((resolve) => {
      const socket = tls.connect(
        { host, port, rejectUnauthorized: false },
        () => {
          socket.end();
          resolve(true);
        }
      );

      socket.on("error", () => {
        resolve(false);
      });

      socket.setTimeout(5000, () => {
        socket.destroy();
        resolve(false);
      });
    });
  }

  private async checkCertificateValidity(
    host: string,
    port: number
  ): Promise<boolean> {
    return new Promise((resolve) => {
      const socket = tls.connect({ host, port }, () => {
        const cert = socket.getPeerCertificate();
        const now = new Date();
        const validFrom = new Date(cert.valid_from);
        const validTo = new Date(cert.valid_to);

        const isValid = now >= validFrom && now <= validTo;
        socket.end();
        resolve(isValid);
      });

      socket.on("error", () => {
        resolve(false);
      });

      socket.setTimeout(5000, () => {
        socket.destroy();
        resolve(false);
      });
    });
  }

  private async checkOpenRelay(host: string): Promise<boolean> {
    return false;
  }

  async getAnalyticsSummary(accountId: string) {
    return {
      message: "Analytics summary not implemented",
      accountId,
    };
  }
}
