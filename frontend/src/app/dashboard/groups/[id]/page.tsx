"use client";

import { Button } from "@/components/ui/button";
import { getGroupById } from "@/utils/api/groups";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import GroupExpenses from "@/components/groups/GroupExpenses";
import GroupIntro from "@/components/groups/GroupIntro";
import GroupButtons from "@/components/groups/GroupButtons";
import GroupMembers from "@/components/groups/GroupMembers";
import { GroupData } from "@/types/groups";
import GroupSettlements from "@/components/groups/GroupSettlements";
import GroupAnalyticsPage from "@/components/groups/GroupAnalyticsPage";

export default function GroupPage() {
  const { id } = useParams();
  const [group, setGroup] = useState<GroupData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGroupData = async (groupId: string ) => {
    try {
      setLoading(true);
      const groupData = await getGroupById(groupId);
      setGroup(groupData as GroupData);
      setError(null);
    } catch (err: any) {
      console.error("Failed to fetch group data:", err);
      const userFacingError = "Failed to load group data.";
      setError(userFacingError);
      setGroup(null);
    } finally {
      setLoading(false);
    }
  };

useEffect(() => {
  if (id) {
    const groupId = Array.isArray(id) ? id[0] : id; 
    fetchGroupData(groupId);
  }
}, [id]);


  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 text-center p-4">
        <Card className="max-w-lg w-full shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-red-600">
              Error
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700">{error}</p>
            <Link href="/dashboard" passHref>
              <Button className="mt-4">Go to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-xl font-medium text-gray-700">
          No group data found.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-10">
      <div className="flex flex-col md:flex-row gap-6">
        <div className="md:w-1/3 space-y-6">
          <GroupIntro group={group} />
          <GroupMembers group={group} />
        </div>

        <div className="md:w-2/3 space-y-6">
          <GroupButtons group={group} />
          <GroupExpenses group={group} />
          <GroupSettlements group={group} />
        </div>
      </div>

      <div className="p-4">
      <GroupAnalyticsPage groupId={group.id}/>
      </div>
    </div>
  );
}
