import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { ThrottlerModule } from "@nestjs/throttler";
import { EmailModule } from "./email/email.module";
import { ImapModule } from "./imap/imap.module";
import { AuthModule } from "./auth/auth.module";
import { SearchModule } from "./search/search.module";
import { AnalyticsModule } from "./analytics/analytics.module";
import { UserModule } from "./user/user.module";
import { DatabaseService } from "./common/database.service";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(process.env.MONGODB_URI),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    EmailModule,
    ImapModule,
    AuthModule,
    SearchModule,
    AnalyticsModule,
    UserModule,
  ],
  providers: [DatabaseService],
})
export class AppModule {}
