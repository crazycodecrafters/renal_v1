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
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import { User } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

export default function DoctorPatientsPage() {
  const firestore = useFirestore();

  const patientsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'users'), where('role', '==', 'patient'));
  }, [firestore]);

  const { data: patients, isLoading } = useCollection<User>(patientsQuery);

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <Card>
        <CardHeader>
          <CardTitle>My Patients</CardTitle>
          <CardDescription>An overview of all patients in the clinic.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date of Birth</TableHead>
                <TableHead>Clinic</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-10 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))}
              {patients?.map((patient) => (
                <TableRow key={patient.uid}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={patient.profile.profileImageUrl} alt="Avatar" />
                        <AvatarFallback>{patient.profile.firstName?.[0]}{patient.profile.lastName?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="grid gap-0.5">
                        <p className="font-semibold">{patient.profile.firstName} {patient.profile.lastName}</p>
                        <p className="text-xs text-muted-foreground">{patient.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge 
                        variant={patient.status === 'active' ? 'default' : 'secondary'} 
                        className={patient.status === 'active' ? 'bg-green-100 text-green-800' : ''}
                    >
                      {patient.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(patient.profile.dateOfBirth).toLocaleDateString()}</TableCell>
                   <TableCell>{patient.clinic?.clinicName}</TableCell>
                  <TableCell>
                    <Button asChild variant="outline" size="sm">
                        <Link href={`/dashboard/doctor/patients/${patient.uid}`}>View Details</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!isLoading && patients?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    No patients found.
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
