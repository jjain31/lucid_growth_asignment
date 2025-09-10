"use client";

import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { EmailList } from "./EmailList";
import { AnalyticsDashboard } from "./AnalyticsDashboard";
import { ImapAccounts } from "./ImapAccounts";
import { SearchInterface } from "./SearchInterface";

export function Dashboard() {
  const [activeView, setActiveView] = useState("emails");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFolder, setSelectedFolder] = useState<string>();

  const renderContent = () => {
    switch (activeView) {
      case "emails":
        return (
          <EmailList
            searchQuery={searchQuery}
            selectedFolder={selectedFolder}
          />
        );
      case "analytics":
        return <AnalyticsDashboard />;
      case "accounts":
        return <ImapAccounts />;
      case "search":
        return (
          <SearchInterface
            onSearch={setSearchQuery}
            onFolderSelect={setSelectedFolder}
          />
        );
      case "settings":
        return (
          <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>
            <div className="bg-white p-6 rounded-lg shadow-md">
              <p className="text-gray-600">Settings panel coming soon...</p>
            </div>
          </div>
        );
      default:
        return (
          <EmailList
            searchQuery={searchQuery}
            selectedFolder={selectedFolder}
          />
        );
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar activeView={activeView} onViewChange={setActiveView} />
      <div className="flex-1 overflow-y-auto">{renderContent()}</div>
    </div>
  );
}
