'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import type { User } from "@/lib/types";
import { Stethoscope, User as UserIcon } from "lucide-react";

const TeamMember = ({ user, role }: { user?: User, role: 'Doctor' | 'Nurse' }) => {
    if (!user) {
        return (
            <div className="flex items-center gap-3 opacity-60">
                <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                    {role === 'Doctor' ? <Stethoscope className="h-5 w-5 text-muted-foreground" /> : <UserIcon className="h-5 w-5 text-muted-foreground" />}
                </div>
                 <div>
                    <p className="font-semibold text-muted-foreground">No {role} Assigned</p>
                    <p className="text-xs text-muted-foreground">Contact clinic for assistance</p>
                </div>
            </div>
        )
    }

    return (
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <Avatar>
                    <AvatarImage src={user.profile.profileImageUrl} />
                    <AvatarFallback>{user.profile.firstName[0]}{user.profile.lastName[0]}</AvatarFallback>
                </Avatar>
                <div>
                    <p className="font-semibold">{user.profile.firstName} {user.profile.lastName}</p>
                    <p className="text-xs text-muted-foreground">{role}</p>
                </div>
            </div>
            <Button variant="outline" size="sm" asChild>
                <a href={`mailto:${user.email}`}>Contact</a>
            </Button>
        </div>
    )
}

export function CareTeamCard({ doctors, nurses }: { doctors?: User[] | null, nurses?: User[] | null }) {

    const primaryDoctor = doctors?.[0];
    const primaryNurse = nurses?.[0];

    return (
        <Card>
            <CardHeader>
                <CardTitle>My Care Team</CardTitle>
                <CardDescription>Your primary points of contact for clinical questions and support.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <TeamMember user={primaryDoctor} role="Doctor" />
                <TeamMember user={primaryNurse} role="Nurse" />
            </CardContent>
        </Card>
    )
}
