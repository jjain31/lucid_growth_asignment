import { api } from "@/lib/api";
import { Analytics } from "@/types";

export const searchService = {
  async fullTextSearch(query: string, accountId?: string, limit = 100) {
    const response = await api.get("/search", {
      params: { q: query, accountId, limit },
    });
    return response.data;
  },

  async advancedSearch(filters: Record<string, unknown>) {
    const response = await api.get("/search/advanced", { params: filters });
    return response.data;
  },

  async getSuggestions(partial: string, accountId?: string) {
    const response = await api.get("/search/suggestions", {
      params: { q: partial, accountId },
    });
    return response.data;
  },

  async getSearchStats(accountId?: string) {
    const response = await api.get("/search/stats", {
      params: { accountId },
    });
    return response.data;
  },

  async getAnalytics(): Promise<Analytics> {
    const response = await api.get("/analytics");
    return response.data;
  },
};
