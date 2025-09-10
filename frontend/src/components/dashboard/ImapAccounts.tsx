"use client";

import { useState, useEffect } from "react";
import { imapService } from "@/services/imap";
import { ImapAccount } from "@/types";
import { formatDate } from "@/lib/utils";
interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
}

// Helper function to extract error message
const getErrorMessage = (error: unknown): string => {
  if (error && typeof error === "object") {
    const apiError = error as ApiError;
    const message =
      apiError.response?.data?.message ||
      apiError.message ||
      "An unknown error occurred";

    // Provide Gmail-specific guidance for authentication errors
    if (
      message.includes("Timed out while authenticating") ||
      message.includes("authentication failed") ||
      message.includes("AUTHENTICATIONFAILED")
    ) {
      return "Authentication failed. For Gmail accounts, please use an App Password instead of your regular password. You can create one at https://support.google.com/accounts/answer/185833";
    }

    return message;
  }
  return "An unknown error occurred";
};

export function ImapAccounts() {
  const [accounts, setAccounts] = useState<ImapAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    host: "",
    port: 993,
    secure: true,
    user: "",
    password: "",
  });

  const fetchAccounts = async () => {
    try {
      setIsLoading(true);
      setError("");
      console.log("Fetching IMAP accounts...");
      const accountList = await imapService.getAccounts();
      console.log("Fetched accounts:", accountList);
      setAccounts(accountList);
    } catch (err: unknown) {
      console.error("Failed to load IMAP accounts:", err);
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      console.log("Submitting IMAP account data:", formData);
      await imapService.createAccount(formData);
      setShowForm(false);
      setFormData({
        name: "",
        host: "",
        port: 993,
        secure: true,
        user: "",
        password: "",
      });
      fetchAccounts();
    } catch (err: unknown) {
      console.error("Failed to create IMAP account:", err);
      setError(getErrorMessage(err));
    }
  };

  const handleSync = async (accountId: string) => {
    try {
      await imapService.syncAccount(accountId);
      fetchAccounts();
    } catch (err: unknown) {
      console.error("Failed to sync account:", err);
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (accountId: string) => {
    if (confirm("Are you sure you want to delete this account?")) {
      try {
        await imapService.deleteAccount(accountId);
        fetchAccounts();
      } catch (err: unknown) {
        console.error("Failed to delete account:", err);
        setError(getErrorMessage(err));
      }
    }
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading accounts...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">IMAP Accounts</h1>
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Add Account
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Add Account Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Add IMAP Account</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="My Email Account"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  IMAP Host
                </label>
                <input
                  type="text"
                  value={formData.host}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, host: e.target.value }))
                  }
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="imap.gmail.com"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Enter the IMAP server hostname (e.g., imap.gmail.com,
                  outlook.office365.com)
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Port
                  </label>
                  <input
                    type="number"
                    value={formData.port}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        port: parseInt(e.target.value),
                      }))
                    }
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>

                <div className="flex items-center pt-6">
                  <input
                    type="checkbox"
                    checked={formData.secure}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        secure: e.target.checked,
                      }))
                    }
                    className="mr-2"
                  />
                  <label className="text-sm text-gray-700">
                    Secure (SSL/TLS)
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Username/Email
                </label>
                <input
                  type="text"
                  value={formData.user}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, user: e.target.value }))
                  }
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="your.email@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      password: e.target.value,
                    }))
                  }
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                <p className="text-xs text-gray-500 mt-1">
                  For Gmail accounts, use an{" "}
                  <a
                    href="https://support.google.com/accounts/answer/185833"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    App Password
                  </a>{" "}
                  instead of your regular password
                </p>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  Add Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Accounts List */}
      <div className="grid gap-4">
        {accounts.map((account) => (
          <div
            key={account._id}
            className="bg-white border border-gray-200 rounded-lg p-6"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {account.email}
                </h3>
                <p className="text-sm text-gray-600">
                  {account.username || account.email}
                </p>
                <p className="text-sm text-gray-500">
                  {account.host}:{account.port}
                </p>
              </div>
              <div className="flex space-x-2">
                <span
                  className={`px-2 py-1 text-xs rounded-full ${getStatusColor(
                    account.isActive
                  )}`}
                >
                  {account.isActive ? "Active" : "Inactive"}
                </span>
                {account.secure && (
                  <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                    SSL/TLS
                  </span>
                )}
                <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">
                  {account.authType || "PLAIN"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
              <div>
                <strong>Last Sync:</strong>{" "}
                {account.lastSyncDate
                  ? formatDate(account.lastSyncDate)
                  : "Never"}
              </div>
              <div>
                <strong>Folders:</strong> {account.folders?.length || 0}{" "}
                folder(s)
              </div>
            </div>

            {account.errorMessage && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm mb-4">
                {account.errorMessage}
              </div>
            )}

            <div className="flex justify-end space-x-2">
              <button
                onClick={() => handleSync(account._id)}
                className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
              >
                Sync Now
              </button>
              <button
                onClick={() => handleDelete(account._id)}
                className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {accounts.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500 mb-4">No IMAP accounts configured</p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
          >
            Add Your First Account
          </button>
        </div>
      )}
    </div>
  );
}
