'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen } from "lucide-react";

export default function EducationPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><BookOpen /> Education</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="flex h-96 items-center justify-center rounded-lg border-2 border-dashed">
                <div className="text-center">
                    <h2 className="text-xl font-semibold">Coming Soon</h2>
                    <p className="text-muted-foreground">
                        Access articles, videos, and resources to learn more about managing your health.
                    </p>
                </div>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
