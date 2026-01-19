'use client';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function SessionDetailPage({ params }: { params: { sessionId: string }}) {
    return (
        <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
            <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/patient/sessions"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Sessions</Link>
            </Button>
            <Card>
                <CardHeader>
                    <CardTitle>Session Details</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>Details for session {params.sessionId} will be displayed here.</p>
                    <p className="text-muted-foreground mt-4">This feature is under development.</p>
                </CardContent>
            </Card>
        </div>
    );
}
