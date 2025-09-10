import { api } from "@/lib/api";
import { Email, SearchQuery, SearchResult } from "@/types";

export const emailService = {
  async getEmails(
    accountId: string,
    page = 1,
    limit = 50
  ): Promise<SearchResult> {
    const response = await api.get("/emails", {
      params: { accountId, page, limit },
    });
    return response.data;
  },

  async getEmail(emailId: string): Promise<Email> {
    const response = await api.get(`/emails/${emailId}`);
    return response.data;
  },

  async searchEmails(params: SearchQuery): Promise<SearchResult> {
    const response = await api.get("/search/emails", { params });
    return response.data;
  },

  async fullTextSearch(
    query: string,
    accountId?: string
  ): Promise<SearchResult> {
    const response = await api.get("/search/full-text", {
      params: { q: query, accountId },
    });
    return response.data;
  },

  async getEmailsByFolder(
    accountId: string,
    folderPath: string
  ): Promise<SearchResult> {
    const response = await api.get(`/emails/folder/${accountId}/${folderPath}`);
    return response.data;
  },
};
