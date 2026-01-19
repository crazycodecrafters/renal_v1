'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Clock, Droplets, Pill, Calendar, ChevronRight, Check } from "lucide-react";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where, orderBy, limit, startOfDay, endOfDay } from 'firebase/firestore';
import { User, TreatmentSession, Medication, MedicationLog, FluidIntake } from '@/lib/types';
import { Skeleton } from "@/components/ui/skeleton";
import { format } from 'date-fns';
import Link from 'next/link';
import { logMedication } from '@/firebase/firestore/writes';
import { useToast } from '@/hooks/use-toast';
import { CareTeamCard } from '@/components/dashboard/care-team-card';

const StatCard = ({ icon, title, value, footer }: { icon: React.ReactNode, title: string, value: React.ReactNode, footer: React.ReactNode }) => (
    <Card>
        <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
                <span className="font-medium">{title}</span>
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
);

const MedicationItem = ({ medication, isTaken, onTake }: { medication: Medication, isTaken: boolean, onTake: (medicationId: string, medicationName: string) => void }) => {
    return (
        <div className={`flex items-start gap-3 p-3 rounded-lg border ${isTaken ? 'bg-green-50/50 border-green-200' : 'bg-background'}`}>
            {isTaken ? <Check className="h-5 w-5 text-green-600 mt-0.5" /> : <Pill className="h-5 w-5 text-muted-foreground mt-0.5" />}
            <div className="flex-1">
                <p className="font-medium">{medication.name} {medication.dose}</p>
                <p className="text-xs text-muted-foreground">Scheduled: {medication.frequency}</p>
            </div>
            {!isTaken && (
                <Button size="sm" variant="outline" onClick={() => onTake(medication.id, medication.name)}>
                    <Check className="mr-2 h-4 w-4" /> Log as Taken
                </Button>
            )}
        </div>
    );
};


export default function PatientDashboard() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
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

  const medicationsQuery = useMemoFirebase(() => {
      if (!firestore || !user) return null;
      return query(
          collection(firestore, 'medications'),
          where('patientId', '==', user.uid)
      );
  }, [firestore, user]);

  const medicationLogsQuery = useMemoFirebase(() => {
      if (!firestore || !user) return null;
      const todayStart = startOfDay(new Date());
      const todayEnd = endOfDay(new Date());
      return query(
          collection(firestore, 'medication_logs'),
          where('patientId', '==', user.uid),
          where('takenAt', '>=', todayStart.toISOString()),
          where('takenAt', '<=', todayEnd.toISOString())
      );
  }, [firestore, user]);

  const fluidIntakeQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    const todayStart = startOfDay(new Date());
    const todayEnd = endOfDay(new Date());
    return query(
        collection(firestore, 'fluid_intake'),
        where('patientId', '==', user.uid),
        where('date', '>=', todayStart.toISOString()),
        where('date', '<=', todayEnd.toISOString())
    );
  }, [firestore, user]);

  const doctorsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'users'), where('role', '==', 'doctor'), limit(1));
  }, [firestore]);

  const nursesQuery = useMemoFirebase(() => {
      if (!firestore) return null;
      return query(collection(firestore, 'users'), where('role', '==', 'nurse'), limit(1));
  }, [firestore]);

  const { data: sessions, isLoading: isSessionsLoading } = useCollection<TreatmentSession>(sessionsQuery);
  const { data: medications, isLoading: isMedsLoading } = useCollection<Medication>(medicationsQuery);
  const { data: medLogs, isLoading: isLogsLoading } = useCollection<MedicationLog>(medicationLogsQuery);
  const { data: fluidIntake, isLoading: isFluidsLoading } = useCollection<FluidIntake>(fluidIntakeQuery);
  const { data: doctors, isLoading: isDoctorsLoading } = useCollection<User>(doctorsQuery);
  const { data: nurses, isLoading: isNursesLoading } = useCollection<User>(nursesQuery);

  const isLoading = isUserLoading || isSessionsLoading || isMedsLoading || isLogsLoading || isFluidsLoading || isDoctorsLoading || isNursesLoading;
  
  const dailyFluidLimit = 1500;
  const totalFluidIntake = fluidIntake?.reduce((acc, entry) => acc + entry.totalMl, 0) || 0;
  const fluidIntakeProgress = (totalFluidIntake / dailyFluidLimit) * 100;

  const handleTakeMedication = async (medicationId: string, medicationName: string) => {
    if (!firestore || !user) return;
    try {
        await logMedication(firestore, user.uid, medicationId, medicationName);
        toast({
            title: "Medication Logged",
            description: `${medicationName} has been marked as taken.`,
        });
    } catch (error) {
        toast({
            variant: 'destructive',
            title: "Logging Failed",
            description: "Could not log medication. Please try again.",
        });
    }
  };

  const takenMedicationIds = new Set(medLogs?.map(log => log.medicationId));
  const completedMeds = medLogs?.length || 0;
  const totalMeds = medications?.length || 0;
  const adherenceProgress = totalMeds > 0 ? (completedMeds / totalMeds) * 100 : 0;

  if (isLoading || !userProfile) {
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
                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Recent Treatment Sessions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </CardContent>
                </Card>
                 <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Today's Medications</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>My Care Team</CardTitle>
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
    <div className="space-y-8 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
            <h1 className="text-3xl font-bold">{greeting}, {userProfile.profile.firstName}! 👋</h1>
            <p className="text-muted-foreground">Here's an overview of your health today. Your next dialysis session is scheduled for 2:00 PM.</p>
        </div>
        <Button asChild>
          <Link href="/dashboard/patient/sessions/new">Log Today's Session</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
            title="Next Treatment"
            icon={<Clock className="text-muted-foreground" />}
            value={
                <>
                Today, <span className="text-primary">2:00</span> PM
                </>
            }
            footer={<>at {userProfile.clinic.clinicName}</>}
        />
         <StatCard
            title="Fluid Intake Today"
            icon={<Droplets className="text-muted-foreground" />}
            value={<>{totalFluidIntake} <span className="text-lg text-muted-foreground">mL</span></>}
            footer={
                <div className="flex items-center gap-2">
                    <Progress value={fluidIntakeProgress} className="h-2 flex-1" />
                    <span className="text-muted-foreground">{fluidIntakeProgress.toFixed(0)}%</span>
                </div>
            }
        />
         <StatCard 
            title="Medication Adherence"
            icon={<Pill className="text-muted-foreground" />}
            value={`${adherenceProgress.toFixed(0)}%`}
            footer={
                <div className="flex items-center gap-2">
                    <Progress value={adherenceProgress} className="h-2 flex-1" />
                    <span>{completedMeds}/{totalMeds} taken</span>
                </div>
            }
        />
         <StatCard 
            title="Upcoming Appointment"
            icon={<Calendar className="text-muted-foreground" />}
            value={format(new Date().setDate(new Date().getDate() + 3), 'MMM dd')}
            footer="Dr. Alan Grant - Checkup"
        />
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Treatment Sessions</CardTitle>
            <Button asChild variant="link" className="text-primary">
                <Link href="/dashboard/patient/sessions">View All <ChevronRight className="w-4 h-4 ml-1" /></Link>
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
                    <Badge variant={session.status === 'completed' || session.status === 'approved' ? 'default' : 'secondary'} className={`capitalize ${session.status === 'completed' || session.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>{session.status.replace('_', ' ')}</Badge>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                   </div>
              </div>  
            ))}
             {sessions?.length === 0 && <p className="text-muted-foreground text-center py-8">No recent sessions found.</p>}
          </CardContent>
        </Card>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Today's Medications</CardTitle>
              <Button asChild variant="link" className="text-primary">
                  <Link href="/dashboard/patient/medications">Manage <ChevronRight className="w-4 h-4 ml-1" /></Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
               {medications?.length > 0 ? (
                 <div className="space-y-3">
                  {medications?.map(med => (
                      <MedicationItem 
                          key={med.id} 
                          medication={med} 
                          isTaken={takenMedicationIds.has(med.id)} 
                          onTake={handleTakeMedication}
                      />
                  ))}
                 </div>
               ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No medications prescribed for today.</p>
               )}
            </CardContent>
          </Card>
          <CareTeamCard doctors={doctors} nurses={nurses} />
        </div>
      </div>
    </div>
  );
}
