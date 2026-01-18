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
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy } from "firebase/firestore";
import type { AIInference, User } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import { Bot, ChevronRight } from "lucide-react";

export default function AiReviewPage() {
  const firestore = useFirestore();

  const reviewsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
        collection(firestore, 'ai_inferences'), 
        where('status', '==', 'pending_review'),
        orderBy('createdAt', 'desc')
    );
  }, [firestore]);

  const usersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'users');
  }, [firestore]);

  const { data: reviews, isLoading: reviewsLoading } = useCollection<AIInference>(reviewsQuery);
  const { data: users, isLoading: usersLoading } = useCollection<User>(usersQuery);

  const isLoading = reviewsLoading || usersLoading;

  const getPatientName = (patientId: string) => {
    const patient = users?.find(u => u.uid === patientId);
    return patient ? `${patient.profile.firstName} ${patient.profile.lastName}` : 'Unknown Patient';
  }

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Bot /> AI Review Queue</CardTitle>
          <CardDescription>AI-generated insights that require your clinical review and approval.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Risk Level</TableHead>
                <TableHead>Confidence</TableHead>
                <TableHead>Date Created</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-28" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-20" /></TableCell>
                </TableRow>
              ))}
              {reviews?.map((review) => (
                <TableRow key={review.id}>
                  <TableCell className="font-medium">{getPatientName(review.patientId)}</TableCell>
                  <TableCell>
                    <Badge variant={review.output.riskLevel === 'critical' || review.output.riskLevel === 'high' ? 'destructive' : 'secondary'} className="capitalize">
                      {review.output.riskLevel}
                    </Badge>
                  </TableCell>
                  <TableCell>{(review.output.confidence * 100).toFixed(0)}%</TableCell>
                  <TableCell>{formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}</TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="outline" size="sm">
                        <Link href={`/dashboard/doctor/ai-review/${review.id}`}>Review <ChevronRight className="w-4 h-4 ml-2" /></Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!isLoading && reviews?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    The AI review queue is empty.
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
