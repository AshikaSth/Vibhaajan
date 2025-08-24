"use client";

import { useEffect, useState } from "react";
import { axiosAuth } from "@/utils/api/axiosAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

// Action type to icon mapping
const getActionIcon = (actionType: string) => {
  const icons: Record<string, string> = {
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
  return icons[actionType] || "📋";
};


interface ActivityLogItem {
  id: string;
  actor_name: string;
  group_name: string;
  action_type: string;
  target: string;
  target_type: string;
  action_details: string;
  created_at: string;
}

export default function ActivityLog() {
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [nextUrl, setNextUrl] = useState<string | null>(null);
  const [prevUrl, setPrevUrl] = useState<string | null>(null);

  const fetchLogs = async (url: string = "/activity_logs/") => {
    setLoading(true);
    try {
      const res = await axiosAuth.get(url);
      setLogs(res.data.results);
      setNextUrl(res.data.next);
      setPrevUrl(res.data.previous);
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
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Activity Logs</h1>
        <Button
          variant="outline"
          size="sm"
          onClick={() => fetchLogs()}
          disabled={loading}
        >
          {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Refresh
        </Button>
      </div>

      <Separator />

      {loading && (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="flex items-center gap-3 py-4">
                <div className="w-10 h-10 rounded-full bg-gray-200"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && logs.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <div className="text-4xl mb-2">📋</div>
          No activity logs found.
        </div>
      )}

      {!loading &&
        logs.map((log) => (
          <Card
            key={log.id}
          >
            <CardContent className="flex items-start gap-4 py-4">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-lg shadow-sm">
                {getActionIcon(log.action_type)}
              </div>

              <div className="flex-1">
                <p className="text-sm font-medium">
                  {log.actor_name}{" "}
                  <span className="font-normal">
                    {log.action_type.replace(/_/g, " ")}
                  </span>
                </p>
                {log.action_details && (
                  <p className="text-sm text-gray-600">{log.action_details}</p>
                )}
                <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                  {log.group_name && (
                    <span className="px-2 py-0.5 bg-white rounded-full shadow-sm">
                      {log.group_name}
                    </span>
                  )}
                  <span>{new Date(log.created_at).toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

      {!loading && logs.length > 0 && (
        <div className="flex justify-between pt-4">
          {prevUrl ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchLogs(prevUrl)}
            >
              ← Previous
            </Button>
          ) : (
            <span />
          )}
          {nextUrl && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => fetchLogs(nextUrl)}
            >
              Next →
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
