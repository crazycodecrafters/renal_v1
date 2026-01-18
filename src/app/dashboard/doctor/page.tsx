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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatCard } from "@/components/dashboard/stat-card";
import { Users, Bot, AlertTriangle } from "lucide-react";
import Link from 'next/link';
import { Button } from "@/components/ui/button";

export default function DoctorDashboard() {
  
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Doctor's Dashboard</h1>
      
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total Patients" value={'...'} icon={Users} description="All patients assigned to you" />
        <StatCard title="High-Risk Patients" value={'...'} icon={AlertTriangle} description="Patients with high risk scores" />
        <StatCard title="Pending AI Reviews" value="1" icon={Bot} description="AI assessments needing approval" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>My Patients</CardTitle>
            <CardDescription>This will show an overview of your assigned patients.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center text-muted-foreground py-12">
              Patient data will be loaded here from Firestore.
            </div>
          </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Pending AI Reviews</CardTitle>
                <CardDescription>AI-generated insights awaiting your approval.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="text-center text-muted-foreground py-12">
                  Pending reviews will appear here.
                </div>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
