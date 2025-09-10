"use client";

import { useState, useEffect } from "react";
import { emailService } from "@/services/email";
import { Email } from "@/types";
import { formatDate, truncateText, getESPColor } from "@/lib/utils";

interface EmailListProps {
  searchQuery?: string;
  selectedFolder?: string;
}

export function EmailList({ searchQuery, selectedFolder }: EmailListProps) {
  const [emails, setEmails] = useState<Email[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchEmails = async () => {
      try {
        setIsLoading(true);
        const result = await emailService.searchEmails({
          query: searchQuery,
          folder: selectedFolder,
          page: currentPage,
          limit: 20,
        });
        setEmails(result.emails);
        setTotalPages(result.totalPages);
      } catch {
        setError("Failed to load emails");
      } finally {
        setIsLoading(false);
      }
    };

    fetchEmails();
  }, [searchQuery, selectedFolder, currentPage]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-gray-600">Loading emails...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex">
      {/* Email List */}
      <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold">Emails ({emails.length})</h2>
        </div>

        <div className="divide-y divide-gray-200">
          {emails.map((email) => (
            <div
              key={email._id}
              onClick={() => setSelectedEmail(email)}
              className={`p-4 cursor-pointer hover:bg-gray-50 ${
                selectedEmail?._id === email._id
                  ? "bg-blue-50 border-l-4 border-blue-500"
                  : ""
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="text-sm font-medium text-gray-900">
                  {truncateText(email.from, 30)}
                </div>
                <div className="text-xs text-gray-500">
                  {formatDate(email.date)}
                </div>
              </div>

              <div className="text-sm font-medium text-gray-900 mb-1">
                {truncateText(email.subject, 40)}
              </div>

              <div className="text-sm text-gray-600 mb-2">
                {email.body.text
                  ? truncateText(email.body.text, 60)
                  : "No preview available"}
              </div>

              <div className="flex justify-between items-center">
                <div className="flex space-x-2">
                  {email.esp && (
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${getESPColor(
                        email.esp
                      )}`}
                    >
                      {email.esp}
                    </span>
                  )}
                  {email.attachments.length > 0 && (
                    <span className="text-xs text-gray-500">
                      📎 {email.attachments.length}
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-500">{email.folder}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-gray-200 flex justify-between items-center">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Email Detail */}
      <div className="flex-1 overflow-y-auto">
        {selectedEmail ? (
          <div className="p-6">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {selectedEmail.subject}
              </h1>
              <div className="text-sm text-gray-600 space-y-1">
                <div>
                  <strong>From:</strong> {selectedEmail.from}
                </div>
                <div>
                  <strong>To:</strong> {selectedEmail.to.join(", ")}
                </div>
                {selectedEmail.cc && selectedEmail.cc.length > 0 && (
                  <div>
                    <strong>CC:</strong> {selectedEmail.cc.join(", ")}
                  </div>
                )}
                <div>
                  <strong>Date:</strong> {formatDate(selectedEmail.date)}
                </div>
                <div>
                  <strong>Folder:</strong> {selectedEmail.folder}
                </div>
              </div>
            </div>

            {selectedEmail.attachments.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2">Attachments</h3>
                <div className="space-y-2">
                  {selectedEmail.attachments.map((attachment, index) => (
                    <div
                      key={index}
                      className="flex items-center space-x-2 p-2 bg-gray-50 rounded"
                    >
                      <span>📎</span>
                      <span className="text-sm">{attachment.filename}</span>
                      <span className="text-xs text-gray-500">
                        ({attachment.contentType})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="prose max-w-none">
              {selectedEmail.body.html ? (
                <div
                  dangerouslySetInnerHTML={{ __html: selectedEmail.body.html }}
                />
              ) : (
                <pre className="whitespace-pre-wrap text-sm">
                  {selectedEmail.body.text}
                </pre>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Select an email to view its content
          </div>
        )}
      </div>
    </div>
  );
}
