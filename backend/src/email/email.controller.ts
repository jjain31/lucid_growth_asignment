import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from "@nestjs/common";
import { EmailService } from "./email.service";
import { CreateEmailDto } from "./dto/create-email.dto";
import { SearchEmailDto } from "./dto/search-email.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("emails")
@UseGuards(JwtAuthGuard)
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post()
  create(@Body() createEmailDto: CreateEmailDto) {
    return this.emailService.create(createEmailDto);
  }

  @Get()
  findAll(
    @Query("accountId") accountId: string,
    @Query("page") page: string = "1",
    @Query("limit") limit: string = "50"
  ) {
    return this.emailService.findAll(
      accountId,
      parseInt(page),
      parseInt(limit)
    );
  }

  @Get("search")
  search(@Query() searchDto: SearchEmailDto) {
    return this.emailService.search(searchDto);
  }

  @Get("full-text-search")
  fullTextSearch(
    @Query("q") searchText: string,
    @Query("accountId") accountId?: string
  ) {
    return this.emailService.fullTextSearch(searchText, accountId);
  }

  @Get("stats/:accountId")
  getStats(@Param("accountId") accountId: string) {
    return this.emailService.getEmailStats(accountId);
  }

  @Get("folder/:accountId/:folderPath")
  getByFolder(
    @Param("accountId") accountId: string,
    @Param("folderPath") folderPath: string
  ) {
    return this.emailService.getEmailsByFolder(accountId, folderPath);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.emailService.findById(id);
  }
}
