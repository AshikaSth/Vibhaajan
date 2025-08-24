"use client";

import { ActivityLog, PaginatedActivityLogList } from "@/types/activity_logs";
import { useEffect, useState } from "react";
import { getActivityLogs } from "@/utils/api/activity_logs";

const getActionIcon = (actionType: string) => {
  const iconMap: Record<string, string> = {
    created_group: "👥",
    updated_group: "✏️",
    deleted_group: "🗑️",
    settled_group: "✅",
    sent_invite: "📨",
    canceled_invite: "❌",
    accepted_invite: "🎉",
    expired_invite: "⏰",
    joined_group: "🚪",
    left_group: "👋",
    removed_member: "🚫",
    created_expense: "💰",
    updated_expense: "📝",
    deleted_expense: "🗑️",
    created_transaction: "💸",
    updated_transaction: "🔄",
  };
  return iconMap[actionType] || "📋";
};

const formatActionType = (actionType: string) => {
  return actionType
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatRelativeTime = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800)
    return `${Math.floor(diffInSeconds / 86400)}d ago`;

  return date.toLocaleDateString();
};

export default function RecentActivity() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await getActivityLogs();
      setLogs(res.results.slice(0, 5));
    } catch (err) {
      console.error("Failed to load logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900"></h2>
        <button
          onClick={fetchLogs}
          disabled={loading}
          className="text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg border">
                <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : logs.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">📋</div>
          <p>No recent activity</p>
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => {
            return (
              <div
                key={log.id}
                className={`flex items-start gap-4 p-4 rounded-lg border transition-all duration-200 hover:shadow-md hover:scale-[1.01] `
                }
              >
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-xl bg-white bg-opacity-80 shadow-sm`}
                >
                  {getActionIcon(log.action_type)}
                </div>

                <div className="flex-1 min-w-0">
                  {/* Actor + Action */}
                  <p className="text-sm font-medium text-gray-900">
                    {log.actor_name || "Unknown user"}{" "}
                    <span className="font-normal text-gray-700">
                      {formatActionType(log.action_type).toLowerCase()}
                    </span>
                  </p>

                  {log.action_details && (
                    <p className="text-sm text-gray-600 mt-1">
                      {log.action_details}
                    </p>
                  )}

                  <div className="flex items-center flex-wrap gap-3 mt-2 text-xs text-gray-500">
                    {log.group_name && (
                      <span className="inline-flex items-center px-2 py-0.5 bg-white bg-opacity-70 rounded-full">
                        {log.group_name}
                      </span>
                    )}
                    <span>{formatRelativeTime(log.created_at)}</span>
                  </div>
                </div>

                <div className="flex-shrink-0">
                  <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-white bg-opacity-80 border border-gray-200">
                    {formatActionType(log.action_type)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
