'use client';

import { useState, useEffect } from 'react';
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Clock, Droplets, HeartPulse, Pill, Calendar, ChevronRight } from "lucide-react";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where, orderBy, limit } from 'firebase/firestore';
import { User, TreatmentSession } from '@/lib/types';
import { Skeleton } from "@/components/ui/skeleton";
import { format } from 'date-fns';
import Link from 'next/link';

const Stat = ({ icon, title, value, footer }: { icon: React.ReactNode, title: string, value: React.ReactNode, footer: React.ReactNode }) => (
    <Card>
        <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
                <span>{title}</span>
                {icon}
            </CardDescription>
            <CardTitle className="text-3xl">{value}</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="text-xs text-muted-foreground">
                {footer}
            </div>
        </CardContent>
    </Card>
)

export default function PatientDashboard() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [greeting, setGreeting] = useState('Good day');

  useEffect(() => {
    const hours = new Date().getHours();
    if (hours < 12) setGreeting('Good morning');
    else if (hours < 18) setGreeting('Good afternoon');
    else setGreeting('Good evening');
  }, []);

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  
  const { data: userProfile, isLoading: isUserLoading } = useDoc<User>(userDocRef);

  const sessionsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'treatment_sessions'),
      where('patientId', '==', user.uid),
      orderBy('date', 'desc'),
      limit(5)
    );
  }, [firestore, user]);

  const { data: sessions, isLoading: isSessionsLoading } = useCollection<TreatmentSession>(sessionsQuery);

  if (isUserLoading || isSessionsLoading || !userProfile) {
    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <Skeleton className="h-9 w-48" />
                <Skeleton className="h-10 w-40" />
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Skeleton className="h-36" />
                <Skeleton className="h-36" />
                <Skeleton className="h-36" />
                <Skeleton className="h-36" />
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Recent Treatment Sessions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Today's Medications</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
            <h1 className="text-3xl font-bold">{greeting}, {userProfile.profile.firstName}! 👋</h1>
            <p className="text-muted-foreground">Here's an overview of your health today. Your next dialysis session is scheduled for 2:00 PM.</p>
        </div>
        <Button>Log Today's Session</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Stat 
            title="Next Treatment"
            icon={<Clock className="text-muted-foreground" />}
            value={
                <>
                Today, <span className="text-primary">2:00</span> PM
                </>
            }
            footer={<>at {userProfile.clinic.clinicName}</>}
        />
         <Stat 
            title="Fluid Intake Today"
            icon={<Droplets className="text-muted-foreground" />}
            value={<>850 <span className="text-lg text-muted-foreground">mL</span></>}
            footer="of 1,500 mL limit"
        />
         <Stat 
            title="Medication Adherence"
            icon={<Pill className="text-muted-foreground" />}
            value="92%"
            footer={<><span className="text-green-600">↑ 5%</span> vs last week</>}
        />
         <Stat 
            title="Upcoming Appointment"
            icon={<Calendar className="text-muted-foreground" />}
            value={format(new Date().setDate(new Date().getDate() + 3), 'MMM dd')}
            footer="Dr. Alan Grant - Checkup"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Treatment Sessions</CardTitle>
            <Button asChild variant="link" className="text-primary">
                <Link href="#">View All <ChevronRight className="w-4 h-4 ml-1" /></Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {sessions && sessions.map(session => (
              <div key={session.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                  <div className="flex items-center gap-4">
                    <div className="text-center bg-muted p-2 rounded-md w-16">
                        <p className="font-bold text-lg">{format(new Date(session.date), 'dd')}</p>
                        <p className="text-xs text-muted-foreground">{format(new Date(session.date), 'EEE')}</p>
                    </div>
                    <div className="flex gap-6 text-sm">
                       <div><span className="text-muted-foreground">Duration:</span> {session.durationMinutes} min</div>
                       <div><span className="text-muted-foreground">Fluid Removed:</span> {session.fluidRemoved} ml</div>
                       {session.post && <div><span className="text-muted-foreground">Post-BP:</span> {session.post.bp.systolic}/{session.post.bp.diastolic}</div>}
                    </div>
                  </div>
                   <div className="flex items-center gap-4">
                    <Badge variant={session.status === 'completed' ? 'default' : 'secondary'} className={`capitalize ${session.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>{session.status.replace('_', ' ')}</Badge>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                   </div>
              </div>  
            ))}
             {sessions?.length === 0 && <p className="text-muted-foreground text-center py-8">No recent sessions found.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Today's Medications</CardTitle>
             <Button asChild variant="link" className="text-primary">
                <Link href="#">Manage <ChevronRight className="w-4 h-4 ml-1" /></Link>
             </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between items-baseline">
                <p className="text-sm font-medium">3 of 5 completed</p>
              </div>
              <Progress value={60} className="h-2 mt-1" />
            </div>

            <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50 border border-green-200">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                        <p className="font-medium">Sevelamer 800mg</p>
                        <p className="text-xs text-muted-foreground">Scheduled: 8:00 AM • Taken at 8:05 AM</p>
                    </div>
                </div>
                 <div className="flex items-start gap-3 p-3 rounded-lg bg-green-50 border border-green-200">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                        <p className="font-medium">Epoetin Alfa 10,000 units</p>
                        <p className="text-xs text-muted-foreground">Scheduled: 9:00 AM • Taken at 9:02 AM</p>
                    </div>
                </div>
                 <div className="flex items-start gap-3 p-3 rounded-lg border">
                    <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div>
                        <p className="font-medium">Amlodipine 5mg</p>
                        <p className="text-xs text-muted-foreground">Scheduled: 9:00 PM</p>
                    </div>
                </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
