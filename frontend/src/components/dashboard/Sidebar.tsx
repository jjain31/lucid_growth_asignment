"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
}

const navigation = [
  { id: "emails", name: "Emails", icon: "📧" },
  { id: "analytics", name: "Analytics", icon: "📊" },
  { id: "accounts", name: "IMAP Accounts", icon: "🔧" },
  { id: "search", name: "Search", icon: "🔍" },
  { id: "settings", name: "Settings", icon: "⚙️" },
];

export function Sidebar({ activeView, onViewChange }: SidebarProps) {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="bg-gray-900 text-white w-64 min-h-screen flex flex-col">
      <div className="p-4">
        <h1 className="text-xl font-bold">Email Manager</h1>
        <p className="text-sm text-gray-300 mt-1">Welcome, {user?.firstName}</p>
      </div>

      <nav className="flex-1 px-4">
        <ul className="space-y-2">
          {navigation.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => onViewChange(item.id)}
                className={`w-full text-left px-3 py-2 rounded-md transition-colors ${
                  activeView === item.id
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                }`}
              >
                <span className="mr-3">{item.icon}</span>
                {item.name}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-700">
        <div className="text-sm text-gray-300 mb-2">{user?.email}</div>
        <button
          onClick={handleLogout}
          className="w-full text-left px-3 py-2 text-gray-300 hover:bg-gray-700 hover:text-white rounded-md transition-colors"
        >
          🚪 Sign Out
        </button>
      </div>
    </div>
  );
}
