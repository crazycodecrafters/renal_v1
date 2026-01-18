'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Droplets, PlusCircle, GlassWater, Apple, Coffee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const mockFluidIntake = [
    { type: 'water', quantity: 250, time: '8:05 AM', icon: GlassWater },
    { type: 'food', quantity: 150, time: '12:30 PM', icon: Apple },
    { type: 'juice', quantity: 200, time: '3:15 PM', icon: Coffee },
];

const totalIntake = mockFluidIntake.reduce((acc, item) => acc + item.quantity, 0);
const dailyLimit = 1500;
const progress = (totalIntake / dailyLimit) * 100;

export default function FluidsPage() {
  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2 text-3xl font-bold"><Droplets /> Diet & Fluid Tracking</CardTitle>
            <CardDescription>Log your daily fluid intake, track dietary goals, and receive personalized tips here.</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="flex flex-col justify-between">
                    <CardHeader>
                        <CardTitle>Today's Intake</CardTitle>
                        <CardDescription>Your fluid intake against your daily limit.</CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                        <div className="text-5xl font-bold">{totalIntake} <span className="text-2xl text-muted-foreground">/ {dailyLimit} mL</span></div>
                        <Progress value={progress} className="mt-2 h-3" />
                         <p className="text-sm text-muted-foreground mt-2">{dailyLimit - totalIntake} mL remaining</p>
                    </CardContent>
                </Card>
                 <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Log New Intake</CardTitle>
                    </CardHeader>
                    <CardContent>
                       <div className="flex gap-4 items-end">
                            <div className="flex-1 space-y-2">
                                <label className="text-sm font-medium">Quantity (mL)</label>
                                <Input type="number" placeholder="e.g., 250" />
                            </div>
                            <div className="flex-1 space-y-2">
                                 <label className="text-sm font-medium">Type</label>
                                <Select>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="water">Water</SelectItem>
                                        <SelectItem value="juice">Juice / Soda</SelectItem>
                                        <SelectItem value="food">Food (Soup, etc.)</SelectItem>
                                         <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <Button size="lg"><PlusCircle className="mr-2" /> Add</Button>
                       </div>
                    </CardContent>
                </Card>
            </div>
        </CardContent>
      </Card>
       <Card>
        <CardHeader>
            <CardTitle>Today's Log</CardTitle>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Time</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead className="text-right">Quantity</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {mockFluidIntake.map((item, index) => (
                        <TableRow key={index}>
                            <TableCell>{item.time}</TableCell>
                            <TableCell className="capitalize flex items-center gap-2">
                                <item.icon className="h-5 w-5 text-muted-foreground" />
                                {item.type}
                            </TableCell>
                            <TableCell className="text-right font-medium">{item.quantity} mL</TableCell>
                        </TableRow>
                    ))}
                    {mockFluidIntake.length === 0 && (
                         <TableRow>
                            <TableCell colSpan={3} className="h-24 text-center">No intake logged today.</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
