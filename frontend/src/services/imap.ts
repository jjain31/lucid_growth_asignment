import { api } from "@/lib/api";
import { ImapAccount } from "@/types";

interface CreateImapAccountData {
  name: string;
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
}

export const imapService = {
  async getAccounts(): Promise<ImapAccount[]> {
    const response = await api.get("/imap/accounts");
    return response.data;
  },

  async createAccount(data: CreateImapAccountData): Promise<ImapAccount> {
    // Transform frontend data to match backend DTO
    const backendData = {
      email: data.user,
      username: data.user,
      host: data.host,
      port: data.port,
      secure: data.secure,
      authType: "PLAIN", // Default to PLAIN auth
      password: data.password,
    };

    console.log("Sending IMAP account data to backend:", backendData);

    try {
      const response = await api.post("/imap/accounts", backendData);
      return response.data;
    } catch (error: unknown) {
      console.error("IMAP account creation failed:", error);
      if (error && typeof error === "object" && "response" in error) {
        const axiosError = error as {
          response?: { data?: unknown; status?: number };
        };
        console.error("Error response:", axiosError.response?.data);
        console.error("Error status:", axiosError.response?.status);
      }
      throw error;
    }
  },

  async testConnection(accountId: string): Promise<boolean> {
    const response = await api.post(`/imap/accounts/${accountId}/test`);
    return response.data;
  },

  async syncAccount(accountId: string): Promise<void> {
    await api.post(`/imap/accounts/${accountId}/sync`);
  },

  async pauseSync(accountId: string): Promise<void> {
    await api.put(`/imap/accounts/${accountId}/pause`);
  },

  async resumeSync(accountId: string): Promise<void> {
    await api.put(`/imap/accounts/${accountId}/resume`);
  },

  async deleteAccount(accountId: string): Promise<void> {
    await api.delete(`/imap/accounts/${accountId}`);
  },
};
