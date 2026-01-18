'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare } from "lucide-react";

export default function MessagesPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><MessageSquare /> Messages</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="flex h-96 items-center justify-center rounded-lg border-2 border-dashed">
                <div className="text-center">
                    <h2 className="text-xl font-semibold">Coming Soon</h2>
                    <p className="text-muted-foreground">
                        Securely communicate with your care team.
                    </p>
                </div>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
