'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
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
} from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy } from "firebase/firestore";
import { FluidIntake } from "@/lib/types";
import { startOfDay, endOfDay } from "date-fns";
import { logFluidIntake } from "@/firebase/firestore/writes";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

const intakeFormSchema = z.object({
    quantity: z.coerce.number().positive("Must be a positive number."),
    type: z.enum(['water', 'juice', 'food', 'other'], { required_error: "Please select a type." }),
});

type IntakeFormValues = z.infer<typeof intakeFormSchema>;

const itemIcons: { [key: string]: React.ElementType } = {
    water: GlassWater,
    juice: Coffee,
    food: Apple,
    other: Droplets,
};

export default function FluidsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<IntakeFormValues>({
    resolver: zodResolver(intakeFormSchema),
    defaultValues: {
        quantity: undefined,
        type: undefined
    }
  });

  const fluidIntakeQuery = useMemoFirebase(() => {
      if (!firestore || !user) return null;
      const todayStart = startOfDay(new Date());
      const todayEnd = endOfDay(new Date());
      return query(
          collection(firestore, 'fluid_intake'),
          where('patientId', '==', user.uid),
          where('date', '>=', todayStart.toISOString()),
          where('date', '<=', todayEnd.toISOString()),
          orderBy('date', 'desc')
      );
  }, [firestore, user]);

  const { data: fluidIntake, isLoading } = useCollection<FluidIntake>(fluidIntakeQuery as any);

  const totalIntake = fluidIntake?.reduce((acc, entry) => acc + entry.totalMl, 0) || 0;
  const dailyLimit = 1500;
  const progress = (totalIntake / dailyLimit) * 100;

  async function onSubmit(data: IntakeFormValues) {
    if (!firestore || !user) {
        toast({ variant: "destructive", title: "Error", description: "User or database not available." });
        return;
    }

    try {
        await logFluidIntake(firestore, user.uid, data.quantity, data.type);
        toast({ title: "Intake Logged", description: `${data.quantity}mL of ${data.type} added.` });
        form.reset();
    } catch (error) {
        toast({ variant: "destructive", title: "Logging Failed", description: "Could not log your intake." });
    }
  }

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
                        {isLoading ? (
                            <Skeleton className="h-24 w-full" />
                        ) : (
                            <>
                                <div className="text-5xl font-bold">{totalIntake} <span className="text-2xl text-muted-foreground">/ {dailyLimit} mL</span></div>
                                <Progress value={progress} className="mt-2 h-3" />
                                <p className="text-sm text-muted-foreground mt-2">{dailyLimit - totalIntake} mL remaining</p>
                            </>
                        )}
                    </CardContent>
                </Card>
                 <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle>Log New Intake</CardTitle>
                    </CardHeader>
                    <CardContent>
                       <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-4 items-end">
                            <FormField
                                control={form.control}
                                name="quantity"
                                render={({ field }) => (
                                    <FormItem className="flex-1 space-y-2">
                                        <FormLabel>Quantity (mL)</FormLabel>
                                        <FormControl><Input type="number" placeholder="e.g., 250" {...field} value={field.value ?? ''} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="type"
                                render={({ field }) => (
                                    <FormItem className="flex-1 space-y-2">
                                        <FormLabel>Type</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="water">Water</SelectItem>
                                                <SelectItem value="juice">Juice / Soda</SelectItem>
                                                <SelectItem value="food">Food (Soup, etc.)</SelectItem>
                                                <SelectItem value="other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button size="lg" type="submit" disabled={form.formState.isSubmitting}><PlusCircle className="mr-2" /> Add</Button>
                       </form>
                       </Form>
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
                    {isLoading && Array.from({length: 3}).map((_, i) => (
                        <TableRow key={i}>
                            <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            <TableCell><Skeleton className="h-5 w-16 ml-auto" /></TableCell>
                        </TableRow>
                    ))}
                    {fluidIntake?.map((item) => {
                        const Icon = itemIcons[item.items[0].type] || Droplets;
                        return (
                            <TableRow key={item.id}>
                                <TableCell>{new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</TableCell>
                                <TableCell className="capitalize flex items-center gap-2">
                                    <Icon className="h-5 w-5 text-muted-foreground" />
                                    {item.items[0].type}
                                </TableCell>
                                <TableCell className="text-right font-medium">{item.totalMl} mL</TableCell>
                            </TableRow>
                        )
                    })}
                    {!isLoading && fluidIntake?.length === 0 && (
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
