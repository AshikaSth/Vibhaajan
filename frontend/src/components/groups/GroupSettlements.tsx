"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { Settlement } from "@/types/settlements";
import { GroupData } from "@/types/groups";
import { getGroupSettlements } from "@/utils/api/groups";
import CreateTransaction from "../transactions/CreateTransaction";

export default function GroupSettlements({ group }: { group: GroupData }) {
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const groupId = group.id;

  useEffect(() => {
  console.log("GroupSettlements mounted");
  console.log("Group data received:", group);
  console.log("Fetching settlements for groupId:", groupId);

  const fetchSettlements = async () => {
    try {
      const response = await getGroupSettlements(groupId);
      console.log("Settlements response:", response);
      setSettlements(response);
    } catch (error) {
      console.error("Error fetching group settlements:", error);
    }
  };

  if (groupId) {
    fetchSettlements();
  } else {
    console.warn("No groupId available to fetch settlements");
  }
}, [groupId, group]);


  return (
    <Card className="shadow-lg max-h-96 overflow-auto">
      <CardHeader className="flex justify-between items-center">
        <CardTitle className="text-xl font-bold">Debt History</CardTitle>
        <div className="flex items-center gap-2">
          <CreateTransaction group={group} />
        </div>
      </CardHeader>
      <CardContent>
        {settlements.map((settlement) => (
  <div
    key={`${settlement.from.id}-${settlement.to.id}`}
    className="flex justify-between items-center p-3 m-2 rounded-lg border"
  >
    <p className="font-medium">
      {settlement.from.username} owes {settlement.to.username}{" "}
      <span className="font-bold">${settlement.amount}</span>
    </p>
  </div>
))}

      </CardContent>
    </Card>
  );
}
