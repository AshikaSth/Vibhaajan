
import type { GroupData } from "@/types/groups";
import { Avatar, AvatarImage, AvatarFallback } from "@radix-ui/react-avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
export default function GroupIntro({ group }: { group: GroupData }) {
  return (
    <Card className="shadow-lg">
      <CardContent className="flex flex-col items-center text-center p-6">
        <Avatar className="w-28 h-28 border-4 border-purple-500 shadow-md overflow-hidden">
          <AvatarImage  className="object-cover w-full h-full"
            src={
              group.avatar ||
              "https://placehold.co/112x112/573d82/ffffff?text=G"
            }
            alt={`Avatar for ${group.name}`}
          />
           <AvatarFallback className="flex items-center justify-center text-xl font-bold">
            {group.name.substring(0, 2).toUpperCase()}
          </AvatarFallback >
        </Avatar>
        <h1 className="mt-4 text-3xl font-bold text-gray-800">{group.name}</h1>
        <p className="text-sm text-gray-500">
          Created by{" "}
          <span className="font-semibold">{group.created_by.username}</span> on{" "}
          {new Date(group.created_at).toLocaleDateString()}
        </p>
      </CardContent>
    </Card>
  );
}
