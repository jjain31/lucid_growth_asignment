import { type ClassValue, clsx } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export function getESPColor(esp: string): string {
  const colors: Record<string, string> = {
    Gmail: "bg-red-100 text-red-800",
    Outlook: "bg-blue-100 text-blue-800",
    Yahoo: "bg-purple-100 text-purple-800",
    SendGrid: "bg-green-100 text-green-800",
    Mailchimp: "bg-yellow-100 text-yellow-800",
    "Amazon SES": "bg-orange-100 text-orange-800",
    Unknown: "bg-gray-100 text-gray-800",
  };
  return colors[esp] || colors["Unknown"];
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
}
