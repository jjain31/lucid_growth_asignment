"use client";

import { useState, useEffect } from "react";
import { searchService } from "@/services/search";
import { Analytics } from "@/types";
import { formatBytes, getESPColor } from "@/lib/utils";

export function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setIsLoading(true);
        const data = await searchService.getAnalytics();
        setAnalytics(data);
      } catch {
        setError("Failed to load analytics");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading analytics...</div>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-600">
          {error || "No analytics data available"}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Email Analytics</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="text-2xl font-bold text-gray-900">
            {analytics.totalEmails.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Total Emails</div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="text-2xl font-bold text-gray-900">
            {Object.keys(analytics.emailsByFolder).length}
          </div>
          <div className="text-sm text-gray-600">Folders</div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="text-2xl font-bold text-gray-900">
            {analytics.attachmentStats.totalEmails.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Emails with Attachments</div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="text-2xl font-bold text-gray-900">
            {formatBytes(analytics.attachmentStats.totalSize)}
          </div>
          <div className="text-sm text-gray-600">Total Attachment Size</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Emails by ESP */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Emails by Email Service Provider
          </h2>
          <div className="space-y-3">
            {Object.entries(analytics.emailsByESP)
              .sort(([, a], [, b]) => b - a)
              .map(([esp, count]) => (
                <div key={esp} className="flex justify-between items-center">
                  <div className="flex items-center">
                    <span
                      className={`px-2 py-1 text-xs rounded-full mr-3 ${getESPColor(
                        esp
                      )}`}
                    >
                      {esp}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    {count.toLocaleString()} (
                    {((count / analytics.totalEmails) * 100).toFixed(1)}%)
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Emails by Folder */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Emails by Folder
          </h2>
          <div className="space-y-3">
            {Object.entries(analytics.emailsByFolder)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 10)
              .map(([folder, count]) => (
                <div key={folder} className="flex justify-between items-center">
                  <div className="text-sm text-gray-700 truncate flex-1 mr-3">
                    {folder}
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    {count.toLocaleString()}
                  </div>
                </div>
              ))}
          </div>
          {Object.keys(analytics.emailsByFolder).length > 10 && (
            <div className="text-xs text-gray-500 mt-2">
              Showing top 10 folders
            </div>
          )}
        </div>

        {/* Top Senders */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Top Senders
          </h2>
          <div className="space-y-3">
            {analytics.topSenders.slice(0, 10).map((sender, index) => (
              <div
                key={sender.email}
                className="flex justify-between items-center"
              >
                <div className="flex items-center">
                  <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs font-medium text-gray-600 mr-3">
                    {index + 1}
                  </div>
                  <div className="text-sm text-gray-700 truncate">
                    {sender.email}
                  </div>
                </div>
                <div className="text-sm font-medium text-gray-900">
                  {sender.count.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Attachment Types */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Attachment Types
          </h2>
          <div className="space-y-3">
            {Object.entries(analytics.attachmentStats.types)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 10)
              .map(([type, count]) => (
                <div key={type} className="flex justify-between items-center">
                  <div className="text-sm text-gray-700">
                    {type || "Unknown"}
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    {count.toLocaleString()}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Email Timeline */}
      <div className="bg-white p-6 rounded-lg shadow-md mt-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Email Timeline (Last 30 Days)
        </h2>
        <div className="grid grid-cols-7 gap-2">
          {analytics.emailsByDate.slice(-30).map((data, index) => {
            const maxCount = Math.max(
              ...analytics.emailsByDate.slice(-30).map((d) => d.count)
            );
            const height =
              maxCount > 0 ? Math.max(4, (data.count / maxCount) * 100) : 4;

            return (
              <div key={index} className="flex flex-col items-center">
                <div
                  className="bg-blue-500 rounded-t w-full"
                  style={{ height: `${height}px` }}
                  title={`${new Date(data.date).toLocaleDateString()}: ${
                    data.count
                  } emails`}
                />
                <div className="text-xs text-gray-500 mt-1">
                  {new Date(data.date).getDate()}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
