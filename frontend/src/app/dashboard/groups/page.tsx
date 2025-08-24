"use client";

import { getGroups } from "@/utils/api/groups";
import { JSX, useEffect, useState } from "react";
import { GroupData } from "@/types/groups";
import GroupManager from "@/components/groups/GroupManager";
import {
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Groups() {
  const [groups, setGroups] = useState<GroupData[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGroupData = async () => {
    try {
      setLoading(true);
      const groupData = await getGroups();
      setGroups(groupData as GroupData[]);
      setError(null);
    } catch (err: any) {
      console.error("Failed to fetch group data:", err);
      setGroups(null);
      setError(
        err.response?.data?.detail || err.message || "Failed to load group data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroupData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <h1>Loading groups...</h1>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="text-center space-y-4">
          <AlertCircle className="w-16 h-16 text-rose-500 mx-auto" />
          <h2 className="text-2xl font-bold text-slate-800">
            Something went wrong
          </h2>
          <p className="text-slate-600">{error}</p>
          <Button
            onClick={fetchGroupData}
            className="bg-rose-500 hover:bg-rose-600"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (!groups || groups.length === 0) {
    return (
      <div className="flex justify-center items-center h-screen">
        <h1>No group data found. Please log in.</h1>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-10">
      <GroupManager viewMode="groupPage" />
    </div>
  );
}