'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useCollection, useFirestore, useMemoFirebase, useAuth } from "@/firebase";
import { collection } from "firebase/firestore";
import type { User } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { updateUserStatus } from "@/firebase/firestore/writes";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function UserManagementPage() {
  const firestore = useFirestore();
  const { user: adminUser } = useAuth();
  const { toast } = useToast();
  const [loadingUserId, setLoadingUserId] = useState<string | null>(null);

  const usersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'users');
  }, [firestore]);

  const { data: users, isLoading } = useCollection<User>(usersQuery);

  const handleUpdateStatus = async (user: User) => {
    if (!firestore || !adminUser) return;
    const newStatus = user.status === 'active' ? 'suspended' : 'active';
    setLoadingUserId(user.uid);
    try {
      await updateUserStatus(firestore, adminUser.uid, user.uid, newStatus);
      toast({
        title: "User Updated",
        description: `${user.profile.firstName} ${user.profile.lastName}'s status has been set to ${newStatus}.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Could not update user status.",
      });
    } finally {
      setLoadingUserId(null);
    }
  };


  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <Card>
        <CardHeader>
          <CardTitle>User Management</CardTitle>
          <CardDescription>View, manage, and edit all users in the system.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Clinic</TableHead>
                <TableHead>Created At</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-10 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))}
              {users?.map((user) => (
                <TableRow key={user.uid}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={user.profile.profileImageUrl} alt="Avatar" />
                        <AvatarFallback>{user.profile.firstName?.[0]}{user.profile.lastName?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="grid gap-0.5">
                        <p className="font-semibold">{user.profile.firstName} {user.profile.lastName}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="capitalize">{user.role}</TableCell>
                  <TableCell>
                    <Badge 
                        variant={user.status === 'active' ? 'default' : 'secondary'} 
                        className={
                            user.status === 'active' ? 'bg-green-100 text-green-800 hover:bg-green-100/80' : 
                            user.status === 'suspended' ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100/80' : ''
                        }
                    >
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{user.clinic?.clinicName}</TableCell>
                  <TableCell>{user.createdAt ? format(new Date(user.createdAt), 'PP') : 'N/A'}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost" disabled={loadingUserId === user.uid}>
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem disabled>Edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleUpdateStatus(user)}>
                          {loadingUserId === user.uid ? 'Updating...' : (user.status === 'active' ? 'Suspend' : 'Activate')}
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" disabled>Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
               {!isLoading && users?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">
                    No users found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
