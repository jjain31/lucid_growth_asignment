import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Email, EmailDocument } from "./email.schema";
import { CreateEmailDto } from "./dto/create-email.dto";
import { SearchEmailDto } from "./dto/search-email.dto";

@Injectable()
export class EmailService {
  constructor(
    @InjectModel(Email.name) private emailModel: Model<EmailDocument>
  ) {}

  async create(createEmailDto: CreateEmailDto): Promise<Email> {
    const createdEmail = new this.emailModel(createEmailDto);
    return createdEmail.save();
  }

  async findAll(accountId: string, page = 1, limit = 50): Promise<Email[]> {
    const skip = (page - 1) * limit;
    return this.emailModel
      .find({ accountId })
      .sort({ receivedDate: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
  }

  async findById(id: string): Promise<Email> {
    return this.emailModel.findById(id).exec();
  }

  async findByMessageId(messageId: string): Promise<Email> {
    return this.emailModel.findOne({ messageId }).exec();
  }

  async search(searchDto: SearchEmailDto): Promise<Email[]> {
    const query: any = {};

    if (searchDto.accountId) {
      query.accountId = searchDto.accountId;
    }

    if (searchDto.from) {
      query.from = new RegExp(searchDto.from, "i");
    }

    if (searchDto.subject) {
      query.subject = new RegExp(searchDto.subject, "i");
    }

    if (searchDto.body) {
      query.fullTextContent = new RegExp(searchDto.body, "i");
    }

    if (searchDto.dateFrom) {
      query.receivedDate = { $gte: new Date(searchDto.dateFrom) };
    }

    if (searchDto.dateTo) {
      query.receivedDate = {
        ...query.receivedDate,
        $lte: new Date(searchDto.dateTo),
      };
    }

    if (searchDto.esp) {
      query.esp = searchDto.esp;
    }

    if (searchDto.senderDomain) {
      query.senderDomain = searchDto.senderDomain;
    }

    return this.emailModel
      .find(query)
      .sort({ receivedDate: -1 })
      .limit(searchDto.limit || 100)
      .exec();
  }

  async fullTextSearch(
    searchText: string,
    accountId?: string
  ): Promise<Email[]> {
    const query: any = {
      $text: { $search: searchText },
    };

    if (accountId) {
      query.accountId = accountId;
    }

    return this.emailModel
      .find(query, { score: { $meta: "textScore" } })
      .sort({ score: { $meta: "textScore" } })
      .limit(100)
      .exec();
  }

  async getEmailsByFolder(
    accountId: string,
    folderPath: string
  ): Promise<Email[]> {
    return this.emailModel
      .find({ accountId, folderPath })
      .sort({ receivedDate: -1 })
      .exec();
  }

  async getEmailStats(accountId: string) {
    const totalEmails = await this.emailModel.countDocuments({ accountId });

    const espStats = await this.emailModel.aggregate([
      { $match: { accountId } },
      { $group: { _id: "$esp", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const domainStats = await this.emailModel.aggregate([
      { $match: { accountId } },
      { $group: { _id: "$senderDomain", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    const avgTimeDelta = await this.emailModel.aggregate([
      { $match: { accountId, timeDelta: { $exists: true } } },
      { $group: { _id: null, avgDelta: { $avg: "$timeDelta" } } },
    ]);

    return {
      totalEmails,
      espStats,
      domainStats,
      avgTimeDelta: avgTimeDelta[0]?.avgDelta || 0,
    };
  }

  async updateFlags(emailId: string, flags: any): Promise<Email> {
    return this.emailModel
      .findByIdAndUpdate(emailId, { $set: { flags } }, { new: true })
      .exec();
  }

  async deleteEmail(emailId: string): Promise<void> {
    await this.emailModel.findByIdAndDelete(emailId).exec();
  }
}
