"use client";

import { useState } from "react";
import { searchService } from "@/services/search";

interface SearchInterfaceProps {
  onSearch: (query: string) => void;
  onFolderSelect: (folder: string) => void;
}

export function SearchInterface({
  onSearch,
  onFolderSelect,
}: SearchInterfaceProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<unknown[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState({
    from: "",
    to: "",
    subject: "",
    hasAttachments: false,
    dateFrom: "",
    dateTo: "",
  });

  const handleSearch = async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    try {
      const searchResults = await searchService.fullTextSearch(query);
      setResults(searchResults);
      onSearch(query);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdvancedSearch = async () => {
    setIsLoading(true);
    try {
      const searchResults = await searchService.advancedSearch({
        ...filters,
        query: query.trim() || undefined,
      });
      setResults(searchResults);
    } catch (error) {
      console.error("Advanced search failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Search Emails</h1>

      {/* Quick Search */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Quick Search
        </h2>
        <div className="flex space-x-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Search emails..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSearch}
            disabled={isLoading}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? "Searching..." : "Search"}
          </button>
        </div>
      </div>

      {/* Advanced Search */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Advanced Search
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              From
            </label>
            <input
              type="text"
              value={filters.from}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, from: e.target.value }))
              }
              placeholder="sender@example.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              To
            </label>
            <input
              type="text"
              value={filters.to}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, to: e.target.value }))
              }
              placeholder="recipient@example.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subject
            </label>
            <input
              type="text"
              value={filters.subject}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, subject: e.target.value }))
              }
              placeholder="Subject contains..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center pt-6">
            <input
              type="checkbox"
              checked={filters.hasAttachments}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  hasAttachments: e.target.checked,
                }))
              }
              className="mr-2"
            />
            <label className="text-sm text-gray-700">Has Attachments</label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date From
            </label>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, dateFrom: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date To
            </label>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, dateTo: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="mt-4">
          <button
            onClick={handleAdvancedSearch}
            disabled={isLoading}
            className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 disabled:opacity-50"
          >
            {isLoading ? "Searching..." : "Advanced Search"}
          </button>
        </div>
      </div>

      {/* Common Folders */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Browse by Folder
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {["INBOX", "Sent", "Drafts", "Trash", "Spam", "Important"].map(
            (folder) => (
              <button
                key={folder}
                onClick={() => onFolderSelect(folder)}
                className="text-left px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                📁 {folder}
              </button>
            )
          )}
        </div>
      </div>

      {/* Search Results */}
      {results.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-md mt-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Search Results ({results.length})
          </h2>
          <div className="text-sm text-gray-600">
            Search results will be displayed in the main email list view.
          </div>
        </div>
      )}
    </div>
  );
}
