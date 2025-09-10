import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  UseGuards,
} from "@nestjs/common";
import { UserService } from "./user.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CreateUserDto } from "./dto/create-user.dto";

@Controller("users")
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post("register")
  register(@Body() userData: CreateUserDto) {
    return this.userService.create(userData);
  }

  @Get(":id")
  @UseGuards(JwtAuthGuard)
  findOne(@Param("id") id: string) {
    return this.userService.findById(id);
  }

  @Put(":id/preferences")
  @UseGuards(JwtAuthGuard)
  updatePreferences(@Param("id") id: string, @Body() preferences: any) {
    return this.userService.updatePreferences(id, preferences);
  }
}
