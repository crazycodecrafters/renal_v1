'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { MessageSquare, Send } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const messages = [
    { from: 'them', text: 'Good morning! Just checking in to see how you are feeling today. Any new symptoms to report?', time: '9:01 AM', avatar: 'https://images.unsplash.com/photo-1691178015259-0d4da710c859?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw0fHxudXJzZSUyMHBvcnRyYWl0fGVufDB8fHx8MTc2ODczMDM0OXww' },
    { from: 'me', text: 'Feeling much better today, thanks for asking! No new symptoms.', time: '9:05 AM' },
    { from: 'them', text: 'That\'s great to hear! Remember to keep an eye on your fluid intake. Let us know if anything changes.', time: '9:06 AM', avatar: 'https://images.unsplash.com/photo-1691178015259-0d4da710c859?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw0fHxudXJzZSUyMHBvcnRyYWl0fGVufDB8fHx8MTc2ODczMDM0OXww' },
];

export default function MessagesPage() {
  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
       <div className="mb-6">
            <h1 className="text-3xl font-bold flex items-center gap-2"><MessageSquare /> Secure Messaging</h1>
            <p className="text-muted-foreground">Communicate securely with your care team.</p>
        </div>
      <Card className="flex-1 flex flex-col">
        <CardHeader className="flex-row items-center justify-between">
            <div className="flex items-center gap-3">
                <Avatar>
                    <AvatarImage src="https://images.unsplash.com/photo-1691178015259-0d4da710c859?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHw0fHxudXJzZSUyMHBvcnRyYWl0fGVufDB8fHx8MTc2ODczMDM0OXww" />
                    <AvatarFallback>CT</AvatarFallback>
                </Avatar>
                <div>
                    <CardTitle>Care Team</CardTitle>
                    <CardDescription>Nurse Jackie, Dr. Grant</CardDescription>
                </div>
            </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, i) => (
                <div key={i} className={`flex items-end gap-2 ${msg.from === 'me' ? 'justify-end' : ''}`}>
                    {msg.from === 'them' && <Avatar className="h-8 w-8"><AvatarImage src={msg.avatar} /></Avatar>}
                    <div className={`max-w-xs rounded-lg px-4 py-2 ${msg.from === 'me' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        <p>{msg.text}</p>
                        <p className={`text-xs mt-1 ${msg.from === 'me' ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>{msg.time}</p>
                    </div>
                </div>
            ))}
        </CardContent>
        <div className="p-4 border-t">
            <div className="relative">
                <Textarea placeholder="Type your message..." className="pr-16" />
                <Button size="icon" className="absolute right-2 top-1/2 -translate-y-1/2">
                    <Send className="h-4 w-4" />
                </Button>
            </div>
        </div>
      </Card>
    </div>
  );
}
