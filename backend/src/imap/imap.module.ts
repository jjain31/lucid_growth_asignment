import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { ImapController } from "./imap.controller";
import { ImapService } from "./imap.service";
import { ImapAccount, ImapAccountSchema } from "./imap-account.schema";
import { EmailModule } from "../email/email.module";
import { AnalyticsModule } from "../analytics/analytics.module";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ImapAccount.name, schema: ImapAccountSchema },
    ]),
    EmailModule,
    AnalyticsModule,
  ],
  controllers: [ImapController],
  providers: [ImapService],
  exports: [ImapService],
})
export class ImapModule {}
