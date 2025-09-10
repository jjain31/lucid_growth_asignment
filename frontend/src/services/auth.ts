import { api } from "@/lib/api";
import { AuthResponse, LoginCredentials, RegisterData, User } from "@/types";

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await api.post("/auth/login", credentials);
    return response.data;
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post("/users/register", data);
    return response.data;
  },

  async getCurrentUser(): Promise<{ data: User }> {
    const response = await api.get("/auth/profile");
    return { data: response.data };
  },

  async getProfile(userId: string): Promise<User> {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  },

  async updatePreferences(
    userId: string,
    preferences: Record<string, unknown>
  ): Promise<User> {
    const response = await api.put(`/users/${userId}/preferences`, preferences);
    return response.data;
  },

  setToken(token: string) {
    localStorage.setItem("auth-token", token);
  },

  getToken(): string | null {
    return localStorage.getItem("auth-token");
  },

  removeToken() {
    localStorage.removeItem("auth-token");
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};
