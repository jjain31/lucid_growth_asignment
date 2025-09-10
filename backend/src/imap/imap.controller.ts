import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Delete,
  Put,
  Request,
} from "@nestjs/common";
import { ImapService } from "./imap.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CreateImapAccountDto } from "./dto/create-imap-account.dto";

@Controller("imap")
@UseGuards(JwtAuthGuard)
export class ImapController {
  constructor(private readonly imapService: ImapService) {}

  @Post("accounts")
  createAccount(@Body() accountData: any, @Request() req) {
    console.log("Received IMAP account data:", accountData);
    console.log("User from JWT:", req.user);

    // Add user ID from JWT token to the account data
    const accountWithUserId = { ...accountData, userId: req.user.id };
    console.log("Final account data:", accountWithUserId);

    return this.imapService.createAccount(accountWithUserId as any);
  }

  @Get("accounts")
  getAccounts(@Request() req) {
    return this.imapService.getAccounts(req.user.id);
  }

  @Post("accounts/:accountId/test")
  testConnection(@Param("accountId") accountId: string) {
    return this.imapService.testConnection(accountId);
  }

  @Post("accounts/:accountId/sync")
  async syncAccount(@Param("accountId") accountId: string) {
    try {
      console.log(`Starting sync for account ID: ${accountId}`);
      await this.imapService.syncAccount(accountId);
      console.log(`Sync completed for account ID: ${accountId}`);
      return { success: true, message: "Sync completed successfully" };
    } catch (error) {
      console.error(`Sync failed for account ID ${accountId}:`, error);
      throw error;
    }
  }

  @Put("accounts/:accountId/pause")
  pauseSync(@Param("accountId") accountId: string) {
    return this.imapService.pauseSync(accountId);
  }

  @Put("accounts/:accountId/resume")
  resumeSync(@Param("accountId") accountId: string) {
    return this.imapService.resumeSync(accountId);
  }

  @Delete("accounts/:accountId")
  deleteAccount(@Param("accountId") accountId: string) {
    return this.imapService.deleteAccount(accountId);
  }

  @Put("accounts/:accountId")
  updateAccount(
    @Param("accountId") accountId: string,
    @Body() updateData: any
  ) {
    return this.imapService.updateAccount(accountId, updateData);
  }
}
