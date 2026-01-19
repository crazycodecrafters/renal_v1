'use client';

import { TreatmentSession } from "@/lib/types";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, Droplets, Gauge, Weight } from "lucide-react";
import { Card } from "@/components/ui/card";
import Link from "next/link";

interface SessionHistoryItemProps {
  session: TreatmentSession;
}

const SessionStat = ({ icon: Icon, value, label }: { icon: React.ElementType, value: string | number, label: string }) => (
    <div className="flex items-center gap-2 text-sm">
        <Icon className="h-5 w-5 text-muted-foreground" />
        <div>
            <div className="font-semibold">{value}</div>
            <div className="text-xs text-muted-foreground">{label}</div>
        </div>
    </div>
);

export function SessionHistoryItem({ session }: SessionHistoryItemProps) {
    const weightChange = session.pre.weightKg - session.post.weightKg;

    return (
        <Link href={`/dashboard/patient/sessions/${session.id}`} passHref>
            <Card className="p-4 hover:bg-muted/50 transition-colors cursor-pointer flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="text-center bg-muted p-2 rounded-md w-16">
                        <p className="font-bold text-lg">{format(new Date(session.date), 'dd')}</p>
                        <p className="text-xs text-muted-foreground uppercase">{format(new Date(session.date), 'MMM')}</p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2">
                        <SessionStat icon={Droplets} value={`${session.fluidRemoved} mL`} label="Fluid Removed" />
                        <SessionStat icon={Weight} value={`${weightChange.toFixed(1)} kg`} label="Weight Loss" />
                        <SessionStat icon={Gauge} value={`${session.post.bp.systolic}/${session.post.bp.diastolic}`} label="Post-BP" />
                        <div className="flex items-center">
                            <Badge 
                                variant={session.status === 'completed' || session.status === 'approved' ? 'default' : 'secondary'} 
                                className={`capitalize text-xs ${session.status === 'completed' || session.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}
                            >
                                {session.status.replace('_', ' ')}
                            </Badge>
                        </div>
                    </div>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground hidden sm:block" />
            </Card>
        </Link>
    )
}
