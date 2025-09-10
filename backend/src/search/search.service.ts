import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Email, EmailDocument } from "../email/email.schema";

@Injectable()
export class SearchService {
  constructor(
    @InjectModel(Email.name) private emailModel: Model<EmailDocument>
  ) {}

  async fullTextSearch(
    query: string,
    accountId?: string,
    limit = 100
  ): Promise<Email[]> {
    const searchQuery: any = {
      $text: { $search: query },
    };

    if (accountId) {
      searchQuery.accountId = accountId;
    }

    return this.emailModel
      .find(searchQuery, { score: { $meta: "textScore" } })
      .sort({ score: { $meta: "textScore" } })
      .limit(limit)
      .exec();
  }

  async advancedSearch(filters: any): Promise<Email[]> {
    const query: any = {};

    if (filters.accountId) query.accountId = filters.accountId;
    if (filters.from) query.from = new RegExp(filters.from, "i");
    if (filters.to) query.to = new RegExp(filters.to, "i");
    if (filters.subject) query.subject = new RegExp(filters.subject, "i");
    if (filters.body) query.fullTextContent = new RegExp(filters.body, "i");
    if (filters.esp) query.esp = filters.esp;
    if (filters.senderDomain) query.senderDomain = filters.senderDomain;

    if (filters.dateFrom || filters.dateTo) {
      query.receivedDate = {};
      if (filters.dateFrom)
        query.receivedDate.$gte = new Date(filters.dateFrom);
      if (filters.dateTo) query.receivedDate.$lte = new Date(filters.dateTo);
    }

    if (filters.hasAttachments) {
      query["attachments.0"] = { $exists: true };
    }

    if (filters.flags) {
      Object.keys(filters.flags).forEach((flag) => {
        query[`flags.${flag}`] = filters.flags[flag];
      });
    }

    return this.emailModel
      .find(query)
      .sort({ receivedDate: -1 })
      .limit(filters.limit || 100)
      .exec();
  }

  async searchSuggestions(
    partial: string,
    accountId?: string
  ): Promise<string[]> {
    const suggestions = new Set<string>();

    const senderQuery: any = {
      from: new RegExp(partial, "i"),
    };
    if (accountId) senderQuery.accountId = accountId;

    const senders = await this.emailModel
      .find(senderQuery)
      .distinct("from")
      .limit(10)
      .exec();

    senders.forEach((sender) => suggestions.add(sender));

    const subjectQuery: any = {
      subject: new RegExp(partial, "i"),
    };
    if (accountId) subjectQuery.accountId = accountId;

    const subjects = await this.emailModel
      .find(subjectQuery)
      .distinct("subject")
      .limit(10)
      .exec();

    subjects.forEach((subject) => suggestions.add(subject));

    return Array.from(suggestions).slice(0, 10);
  }

  async getSearchStats(accountId?: string) {
    const matchQuery = accountId ? { accountId } : {};

    const totalEmails = await this.emailModel.countDocuments(matchQuery);

    const topSenders = await this.emailModel.aggregate([
      { $match: matchQuery },
      { $group: { _id: "$from", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    const topDomains = await this.emailModel.aggregate([
      { $match: matchQuery },
      { $group: { _id: "$senderDomain", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    const topESPs = await this.emailModel.aggregate([
      { $match: matchQuery },
      { $group: { _id: "$esp", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    return {
      totalEmails,
      topSenders,
      topDomains,
      topESPs,
    };
  }
}
