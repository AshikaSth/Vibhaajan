import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  MoreHorizontal,
  User,
  Settings,
  LogOut,
  EllipsisVertical,
} from 'lucide-react';
import { GroupData } from '@/types/groups';
import GenerateInviteLink from './GenerateInviteLink';
import InviteDialog from './InviteDialog';
import LeaveGroup from './LeaveGroup';

export default function MemberDropdownMenu({ group }: { group: GroupData } ) {
  return (
    
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="outline"><EllipsisVertical /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end">
          <DropdownMenuLabel>Group Settings</DropdownMenuLabel>
          <DropdownMenuItem>
            <LeaveGroup groupId={group.id} onGroupLeft={function (): void {
            throw new Error('Function not implemented.');
          } } />
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
  );
}
