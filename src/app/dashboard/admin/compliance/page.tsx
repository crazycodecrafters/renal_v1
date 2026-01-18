'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CompliancePage() {
  return (
    <div className="space-y-6">
       <Card>
        <CardHeader>
            <CardTitle>Compliance Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="flex h-96 items-center justify-center rounded-lg border-2 border-dashed">
                <div className="text-center">
                    <h2 className="text-xl font-semibold">Coming Soon</h2>
                    <p className="text-muted-foreground">
                        A comprehensive dashboard for audit logs, data retention policies, and HIPAA compliance will be available here.
                    </p>
                </div>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
