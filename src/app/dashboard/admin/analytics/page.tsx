'use client';

import { useMemo } from "react";
import { Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Users, ShieldCheck, Bot } from "lucide-react";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { User, Alert, AIInference } from "@/lib/types";
import { endOfMonth, format, startOfMonth, subMonths, startOfWeek, endOfWeek, eachDayOfInterval } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

const chartConfig = {
  patients: { label: "Patients", color: "hsl(var(--chart-1))" },
  clinicians: { label: "Clinicians", color: "hsl(var(--chart-2))" },
  high: { label: "High Severity", color: "hsl(var(--chart-4))" },
  critical: { label: "Critical", color: "hsl(var(--destructive))" },
  confidence: { label: "Avg. Confidence", color: "hsl(var(--chart-1))" },
  accuracy: { label: "Approval Rate", color: "hsl(var(--chart-2))" },
} satisfies import("@/components/ui/chart").ChartConfig;


export default function AnalyticsPage() {
  const firestore = useFirestore();

  const usersQuery = useMemoFirebase(() => firestore ? collection(firestore, 'users') : null, [firestore]);
  const alertsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    const lastWeekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    return query(collection(firestore, 'alerts'), where('createdAt', '>=', lastWeekStart.toISOString()));
  }, [firestore]);
  const inferencesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'ai_inferences') : null, [firestore]);

  const { data: users, isLoading: usersLoading } = useCollection<User>(usersQuery);
  const { data: alerts, isLoading: alertsLoading } = useCollection<Alert>(alertsQuery);
  const { data: inferences, isLoading: inferencesLoading } = useCollection<AIInference>(inferencesQuery);

  const isLoading = usersLoading || alertsLoading || inferencesLoading;

  const userAdoptionData = useMemo(() => {
    const data = Array.from({ length: 6 }).map((_, i) => {
      const d = subMonths(new Date(), 5 - i);
      return { month: format(d, 'MMM'), patients: 0, clinicians: 0 };
    });

    users?.forEach(user => {
      const month = format(new Date(user.createdAt), 'MMM');
      const entry = data.find(d => d.month === month);
      if (entry) {
        if (user.role === 'patient') entry.patients++;
        else if (user.role === 'doctor' || user.role === 'nurse') entry.clinicians++;
      }
    });
    return data;
  }, [users]);

  const alertTrendsData = useMemo(() => {
    const today = new Date();
    const lastWeekStart = startOfWeek(today, { weekStartsOn: 1 });
    const lastWeekEnd = endOfWeek(today, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start: lastWeekStart, end: lastWeekEnd });

    const data = weekDays.map(day => ({
        date: format(day, 'E'),
        high: 0,
        critical: 0,
    }));

    alerts?.forEach(alert => {
        const dayStr = format(new Date(alert.createdAt), 'E');
        const entry = data.find(d => d.date === dayStr);
        if (entry) {
            if(alert.severity === 'high') entry.high++;
            if(alert.severity === 'critical') entry.critical++;
        }
    });
    return data;
  }, [alerts]);

  const aiPerformanceData = useMemo(() => {
     const data = Array.from({ length: 6 }).map((_, i) => {
      const d = subMonths(new Date(), 5 - i);
      return { month: format(d, 'MMM'), confidence: 0, accuracy: 0, count: 0, approved: 0, rejected: 0 };
    });

    inferences?.forEach(inf => {
        const month = format(new Date(inf.createdAt), 'MMM');
        const entry = data.find(d => d.month === month);
        if (entry) {
            entry.count++;
            entry.confidence += inf.output.confidence;
            if (inf.status === 'approved') entry.approved++;
            if (inf.status === 'rejected') entry.rejected++;
        }
    });

    return data.map(d => ({
        month: d.month,
        confidence: d.count > 0 ? d.confidence / d.count : 0,
        accuracy: (d.approved + d.rejected) > 0 ? d.approved / (d.approved + d.rejected) : 0,
    }))
  }, [inferences]);

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
       <CardHeader className="p-0 mb-6">
            <CardTitle className="text-3xl font-bold">Analytics & Reporting</CardTitle>
            <CardDescription>In-depth analytics on user adoption, alert trends, and AI model performance.</CardDescription>
        </CardHeader>
        
      <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Users /> User Adoption</CardTitle>
                <CardDescription>Monthly growth of patients and clinicians.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-[250px] w-full">
                    {isLoading ? <Skeleton className="h-full w-full" /> : (
                        <ResponsiveContainer>
                            <BarChart data={userAdoptionData}>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                                <YAxis />
                                <Tooltip content={<ChartTooltipContent />} />
                                <Legend />
                                <Bar dataKey="patients" fill="var(--color-patients)" radius={4} />
                                <Bar dataKey="clinicians" fill="var(--color-clinicians)" radius={4} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </ChartContainer>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><ShieldCheck /> Alert Trends</CardTitle>
                <CardDescription>High and critical alerts over the last week.</CardDescription>
            </CardHeader>
            <CardContent>
                 <ChartContainer config={chartConfig} className="h-[250px] w-full">
                    {isLoading ? <Skeleton className="h-full w-full" /> : (
                        <ResponsiveContainer>
                            <LineChart data={alertTrendsData}>
                                <CartesianGrid vertical={false} />
                                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                                <YAxis />
                                <Tooltip content={<ChartTooltipContent indicator="dot"/>} />
                                <Legend />
                                <Line type="monotone" dataKey="high" stroke="var(--color-high)" strokeWidth={2} dot={false} />
                                <Line type="monotone" dataKey="critical" stroke="var(--color-critical)" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    )}
                </ChartContainer>
            </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Bot /> AI Model Performance</CardTitle>
            <CardDescription>Tracking Gemini model confidence and clinician approval rates over time.</CardDescription>
        </CardHeader>
        <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
                {isLoading ? <Skeleton className="h-full w-full" /> : (
                    <ResponsiveContainer>
                        <LineChart data={aiPerformanceData}>
                            <CartesianGrid vertical={false} />
                            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                            <YAxis domain={[0.7, 1]} />
                            <Tooltip content={<ChartTooltipContent indicator="dot" />} />
                            <Legend />
                            <Line type="monotone" dataKey="confidence" name="Avg. Confidence" stroke="var(--color-confidence)" strokeWidth={3} />
                            <Line type="monotone" dataKey="accuracy" name="Approval Rate" stroke="var(--color-accuracy)" strokeWidth={3} />
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
