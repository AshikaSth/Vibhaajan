import InviteDialog from "@/components/groups/InviteDialog";
import type { GroupData } from "@/types/groups";
import GenerateInviteLink from "./GenerateInviteLink";
import MemberDropdownMenu from "./MemberDropDownMenu";
import { useState } from "react";
export default function GroupButtons({ group }: { group: GroupData }) {
  return (
    <div className="flex justify-between items-center p-4 rounded-lg bg-white shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800">Overview</h2>
      <div className="flex gap-2">
        <GenerateInviteLink group={group} />
        <InviteDialog group={group} />
        <MemberDropdownMenu group={group} />
      </div>
    </div>
  );
}
