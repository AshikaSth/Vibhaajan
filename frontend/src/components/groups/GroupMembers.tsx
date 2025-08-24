"use client";

import { useEffect, useState } from "react";
import { Users, Plus, Banknote, Edit, Share2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { GroupData, MemberData } from "@/types/groups";
import { getGroupMembers } from "@/utils/api/groupMember";
import GenerateInviteLink from "./GenerateInviteLink";

export default function GroupMembers({ group }: { group: GroupData }) {
  const members = group.members || [];

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center text-lg font-bold">
          <Users className="h-5 w-5 mr-2" />
          Members
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {members.length > 0 ? (
          members.map((member) => (
            <div key={member.id} className="flex items-center space-x-3">
              <Avatar className="h-8 w-8">
                <AvatarImage
                  src={
                    member.user.avatar ||
                    "https://placehold.co/32x32/573d82/ffffff?text=M"
                  }
                />
                <AvatarFallback>
                  {member.user.username?.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{member.user.username}</p>
                <p className="text-sm text-gray-500">{member.user.email}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-500">No members found.</p>
        )}
      </CardContent>
    </Card>
  );
}
