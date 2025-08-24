"use client";

import { useState, useEffect } from "react";
import CreateGroupForm from "@/components/groups/CreateGroupForm";
import Link from "next/link";
import { GroupData } from "@/types/groups";
import { Separator } from "@/components/ui/separator";
import { ErrorDialog } from "@/components/ErrorDialog";
import { getGroups } from "@/utils/api/groups";
import {
  Users,
  Calendar,
  CheckCircle,
  AlertCircle,
  Crown,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import DeleteGroup from "./DeleteGroup";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type GroupManagerProps = {
  viewMode: "dashboard" | "groupPage";
};

const LoadingSpinner = () => (
  <div className="flex justify-center items-center h-48">
    <div className="relative">
      <div className="w-10 h-10 border-4 border-slate-200 border-t-emerald-500 rounded-full animate-spin"></div>
      <div className="absolute inset-0 w-10 h-10 border-4 border-transparent border-r-emerald-300 rounded-full animate-spin animate-reverse"></div>
    </div>
  </div>
);

export default function GroupManager({ viewMode }: GroupManagerProps) {
  const [groups, setGroups] = useState<GroupData[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [errorDialogMessage, setErrorDialogMessage] = useState("");

  const fetchGroupData = async () => {
    try {
      setLoading(true);
      const data = await getGroups();
      setGroups(data as GroupData[]);
      setError(null);
      setShowErrorDialog(false);
      setErrorDialogMessage("");
    } catch (err: any) {
      const errMsg =
        err.response?.data?.detail ||
        err.message ||
        "Failed to load group data.";
      setError(errMsg);
      setShowErrorDialog(true);
      setErrorDialogMessage(errMsg);
      setGroups(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroupData();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div
        className={
          viewMode === "dashboard"
            ? "p-8"
            : "min-h-screen flex items-center justify-center"
        }
      >
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div
        className={
          viewMode === "dashboard"
            ? "p-8"
            : "min-h-screen flex items-center justify-center"
        }
      >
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
      <div
        className={
          viewMode === "dashboard"
            ? "p-8"
            : "min-h-screen flex items-center justify-center"
        }
      >
        <div className="text-center space-y-6">
          <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-full flex items-center justify-center mx-auto">
            <Users className="w-12 h-12 text-indigo-600" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-slate-800">No groups yet</h2>
            <p className="text-slate-600 max-w-md mx-auto">
              Create your first group to start splitting expenses with friends
              and family
            </p>
          </div>
          <CreateGroupForm onGroupCreated={fetchGroupData} />
        </div>
      </div>
    );
  }

  return (
    <div
    >
      <div
        className={
          viewMode === "dashboard" ? "p-8" : "max-w-7xl mx-auto px-6 py-12"
        }
      >
        <div className="flex items-center justify-between mb-8">
          <div className="space-y-2">
            <h1
              className={`font-bold ${
                viewMode === "dashboard"
                  ? "text-2xl text-slate-800"
                  : "text-4xl bg-gradient-to-r from-slate-800 via-blue-800 to-indigo-800 bg-clip-text text-transparent"
              }`}
            >
              Your Groups
            </h1>
            {viewMode !== "dashboard" && (
              <p className="text-lg text-slate-600">
                Manage your shared expenses across all groups
              </p>
            )}
          </div>
          <CreateGroupForm onGroupCreated={fetchGroupData} />
        </div>

        {viewMode !== "dashboard" && groups.length > 0 && (
          <div className="mb-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-100">
              <CardContent className="p-6 text-center">
                <TrendingUp className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-emerald-700">
                  {groups.length}
                </p>
                <p className="text-sm text-emerald-600">Total Groups</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
              <CardContent className="p-6 text-center">
                <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-blue-700">
                  {groups.reduce(
                    (acc, group) => acc + (group.members?.length || 0),
                    0
                  )}
                </p>
                <p className="text-sm text-blue-600">Total Members</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-100">
              <CardContent className="p-6 text-center">
                <CheckCircle className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                <p className="text-2xl font-bold text-purple-700">
                  {groups.filter((group) => group.is_settled).length}
                </p>
                <p className="text-sm text-purple-600">Settled Groups</p>
              </CardContent>
            </Card>
          </div>
        )}

        {viewMode !== "dashboard" && <Separator className="mb-8" />}

        <div
          className={
            viewMode === "dashboard"
              ? "flex space-x-6 overflow-x-auto pb-4"
              : "grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6"
          }
        >
          {groups.map((group: GroupData) => {
            const memberCount = group.members?.length || 0;
            const currentUserMember = group.members?.find(
              (member) => member.is_owner
            );

            return (
              <Card
                key={group.id}
                className={`relative overflow-hidden bg-white border border-slate-200 shadow-md hover:shadow-lg transition-all duration-300 ${
                  viewMode === "dashboard" ? "min-w-[350px] flex-shrink-0" : ""
                }`}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50 opacity-50" />

                <CardHeader className="relative z-10 pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={group.avatar || "/placeholder-group.png"}
                          alt={`${group.name} avatar`}
                          className="w-14 h-14 rounded-lg object-cover border border-slate-200"
                        />
                        {group.is_settled && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-lg font-semibold text-slate-800">
                          {group.name}
                        </CardTitle>
                        <div className="flex flex-wrap items-center gap-1 mt-1">
                          <Badge
                            variant={group.is_settled ? "default" : "secondary"}
                            className="text-xs"
                          >
                            {group.is_settled ? "Settled" : "Active"}
                          </Badge>
                          {currentUserMember?.is_owner && (
                            <Badge
                              variant="outline"
                              className="text-xs flex items-center gap-1"
                            >
                              <Crown className="w-3 h-3" />
                              Owner
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    {viewMode !== "dashboard" && (
                      <div className="flex space-x-1">
                        <CreateGroupForm
                          isEdit={true}
                          groupId={group.id}
                          defaultValues={{ name: group.name, avatar: null }}
                          onGroupCreated={fetchGroupData}
                        />
                        <DeleteGroup
                          groupId={group.id}
                          onGroupDeleted={fetchGroupData}
                        />
                      </div>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="relative z-10 pt-0">
                  <Link
                    href={`/dashboard/groups/${group.id}`}
                    className="block space-y-4 hover:scale-[1.01] transition-transform duration-200"
                  >
                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-2 text-sm">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <Users className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">
                            {memberCount}
                          </p>
                          <p className="text-xs text-slate-500">Members</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <div className="p-2 bg-purple-100 rounded-lg">
                          <Calendar className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 text-xs">
                            {formatDate(group.created_at)}
                          </p>
                          <p className="text-xs text-slate-500">Created</p>
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>Created by</span>
                        <span className="font-medium text-slate-700">
                          {group.created_by?.username || "Unknown"}
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all duration-300" />
                    </div>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <ErrorDialog
        isOpen={showErrorDialog}
        onClose={() => setShowErrorDialog(false)}
        title="Error Loading Groups"
        message={errorDialogMessage}
        actionButtonText="Try Again"
        onActionButtonClick={fetchGroupData}
      />
    </div>
  );
}
