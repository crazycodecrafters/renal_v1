'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Users, ShieldCheck, Bot } from "lucide-react";

const userAdoptionData = [
  { month: 'Jan', patients: 12, clinicians: 5 },
  { month: 'Feb', patients: 19, clinicians: 7 },
  { month: 'Mar', patients: 32, clinicians: 12 },
  { month: 'Apr', patients: 45, clinicians: 15 },
  { month: 'May', patients: 62, clinicians: 20 },
  { month: 'Jun', patients: 85, clinicians: 25 },
];

const alertTrendsData = [
    { date: 'Mon', high: 4, critical: 1 },
    { date: 'Tue', high: 3, critical: 2 },
    { date: 'Wed', high: 5, critical: 1 },
    { date: 'Thu', high: 2, critical: 0 },
    { date: 'Fri', high: 6, critical: 3 },
    { date: 'Sat', high: 4, critical: 2 },
    { date: 'Sun', high: 1, critical: 0 },
];

const aiPerformanceData = [
  { month: 'Jan', confidence: 0.82, accuracy: 0.85 },
  { month: 'Feb', confidence: 0.84, accuracy: 0.86 },
  { month: 'Mar', confidence: 0.85, accuracy: 0.88 },
  { month: 'Apr', confidence: 0.88, accuracy: 0.90 },
  { month: 'May', confidence: 0.90, accuracy: 0.91 },
  { month: 'Jun', confidence: 0.92, accuracy: 0.93 },
];

const chartConfig = {
  patients: {
    label: "Patients",
    color: "hsl(var(--chart-1))",
  },
  clinicians: {
    label: "Clinicians",
    color: "hsl(var(--chart-2))",
  },
   high: {
    label: "High Severity",
    color: "hsl(var(--chart-4))",
  },
  critical: {
    label: "Critical",
    color: "hsl(var(--destructive))",
  },
   confidence: {
    label: "Avg. Confidence",
    color: "hsl(var(--chart-1))",
  },
  accuracy: {
    label: "Approval Rate",
    color: "hsl(var(--chart-2))",
  },
} satisfies import("@/components/ui/chart").ChartConfig;


export default function AnalyticsPage() {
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
            </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
