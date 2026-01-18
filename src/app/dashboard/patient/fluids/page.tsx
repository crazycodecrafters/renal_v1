'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Droplets } from "lucide-react";

export default function FluidsPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Droplets /> Diet & Fluid Tracking</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="flex h-96 items-center justify-center rounded-lg border-2 border-dashed">
                <div className="text-center">
                    <h2 className="text-xl font-semibold">Coming Soon</h2>
                    <p className="text-muted-foreground">
                        Log your daily fluid intake, track dietary goals, and receive personalized tips here.
                    </p>
                </div>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
