'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen, Search, Youtube, FileText, Podcast } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const educationContent = [
    { id: 1, title: 'Understanding Your Kidney Function', type: 'Article', format: 'Article', icon: FileText, duration: '5 min read', tags: ['Basics', 'Kidney Health'] },
    { id: 2, title: 'Managing Fluid Intake on Dialysis', type: 'Video', format: 'Video', icon: Youtube, duration: '8 min watch', tags: ['Diet', 'Fluids'] },
    { id: 3, title: 'Caring for Your Access Site', type: 'Article', format: 'Article', icon: FileText, duration: '7 min read', tags: ['AV Fistula', 'Care'] },
    { id:4, title: 'The Dialysis Diet: A Beginner\'s Guide', type: 'Podcast', format: 'Podcast', icon: Podcast, duration: '25 min listen', tags: ['Diet', 'Nutrition'] },
    { id: 5, title: 'Dealing with Cramps During Dialysis', type: 'Video', format: 'Video', icon: Youtube, duration: '4 min watch', tags: ['Symptoms', 'Comfort'] },
];

export default function EducationPage() {
  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
        <div>
            <h1 className="text-3xl font-bold flex items-center gap-2"><BookOpen /> Education</h1>
            <p className="text-muted-foreground">Access articles, videos, and resources to learn more about managing your health.</p>
        </div>
      <Card>
        <CardHeader>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search for topics like 'diet', 'fistula', etc..." className="pl-10" />
            </div>
        </CardHeader>
        <CardContent className="space-y-4">
            {educationContent.map(item => (
                <Card key={item.id} className="p-4 flex items-start gap-4 hover:bg-muted/50 transition-colors cursor-pointer">
                    <item.icon className="h-8 w-8 text-primary mt-1" />
                    <div className="flex-1">
                        <p className="font-semibold">{item.title}</p>
                        <p className="text-sm text-muted-foreground">{item.format} • {item.duration}</p>
                        <div className="mt-2 flex gap-2">
                            {item.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                        </div>
                    </div>
                </Card>
            ))}
        </CardContent>
      </Card>
    </div>
  );
}
