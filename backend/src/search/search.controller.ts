import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { SearchService } from "./search.service";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("search")
@UseGuards(JwtAuthGuard)
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  fullTextSearch(
    @Query("q") query: string,
    @Query("accountId") accountId?: string,
    @Query("limit") limit?: string
  ) {
    return this.searchService.fullTextSearch(
      query,
      accountId,
      limit ? parseInt(limit) : 100
    );
  }

  @Get("advanced")
  advancedSearch(@Query() filters: any) {
    return this.searchService.advancedSearch(filters);
  }

  @Get("suggestions")
  searchSuggestions(
    @Query("q") partial: string,
    @Query("accountId") accountId?: string
  ) {
    return this.searchService.searchSuggestions(partial, accountId);
  }

  @Get("stats")
  getSearchStats(@Query("accountId") accountId?: string) {
    return this.searchService.getSearchStats(accountId);
  }
}
