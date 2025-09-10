"use client";

import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Home() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.push("/dashboard");
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Email Manager
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Centralized email management across multiple IMAP servers. Connect,
            sync, and process your emails with powerful analytics and search
            capabilities.
          </p>
          <div className="space-x-4">
            <Link
              href="/login"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold border border-blue-600 hover:bg-blue-50 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-3xl mb-4">🔗</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Multi-IMAP Support
            </h3>
            <p className="text-gray-600">
              Connect to multiple email accounts across different IMAP servers
              and manage them from a single interface.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-3xl mb-4">📊</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Email Analytics
            </h3>
            <p className="text-gray-600">
              Get insights into your email patterns, ESP detection, server
              analysis, and comprehensive email statistics.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-3xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Powerful Search
            </h3>
            <p className="text-gray-600">
              Full-text search across all your emails with advanced filtering
              and real-time search suggestions.
            </p>
          </div>
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-8">
            Key Features
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-2xl mb-2">⚡</div>
              <h4 className="font-semibold text-gray-900">Real-time Sync</h4>
              <p className="text-sm text-gray-600">
                Live email synchronization
              </p>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-2">🛡️</div>
              <h4 className="font-semibold text-gray-900">Secure</h4>
              <p className="text-sm text-gray-600">
                JWT authentication & encryption
              </p>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-2">📧</div>
              <h4 className="font-semibold text-gray-900">ESP Detection</h4>
              <p className="text-sm text-gray-600">
                Identify email service providers
              </p>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-2">📁</div>
              <h4 className="font-semibold text-gray-900">Folder Management</h4>
              <p className="text-sm text-gray-600">
                Organize emails efficiently
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
