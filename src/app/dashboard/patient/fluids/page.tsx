'use client';

import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Droplets, PlusCircle, GlassWater, Apple, Coffee, Flame, Utensils, Zap } from "lucide-react";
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
import { FluidIntake, FoodLog } from "@/lib/types";
import { startOfDay, endOfDay } from "date-fns";
import { logFluidIntake, logFoodDiaryEntry } from "@/firebase/firestore/writes";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

const intakeFormSchema = z.object({
    quantity: z.coerce.number().positive("Must be a positive number."),
    type: z.enum(['water', 'juice', 'food', 'other'], { required_error: "Please select a type." }),
});
type IntakeFormValues = z.infer<typeof intakeFormSchema>;

const foodFormSchema = z.object({
    description: z.string().min(3, "Please describe your meal."),
    mealType: z.enum(['Breakfast', 'Lunch', 'Dinner', 'Snack'], { required_error: "Please select a meal type." }),
});
type FoodFormValues = z.infer<typeof foodFormSchema>;

const itemIcons: { [key: string]: React.ElementType } = {
    water: GlassWater,
    juice: Coffee,
    food: Apple,
    other: Droplets,
};

const NutrientCard = ({ title, value, limit, unit, icon: Icon }: { title: string, value: number, limit: number, unit: string, icon: React.ElementType }) => {
    const progress = (value / limit) * 100;
    return (
        <Card>
            <CardHeader className="pb-2">
                <CardDescription className="flex items-center justify-between">
                    <span className="font-medium">{title}</span>
                    <Icon className="text-muted-foreground h-5 w-5" />
                </CardDescription>
                <CardTitle className="text-3xl">{value.toFixed(0)} <span className="text-lg text-muted-foreground">/ {limit} {unit}</span></CardTitle>
            </CardHeader>
            <CardContent>
                <Progress value={progress} className="h-2" />
            </CardContent>
        </Card>
    );
};

export default function FluidsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const fluidForm = useForm<IntakeFormValues>({
    resolver: zodResolver(intakeFormSchema),
    defaultValues: { quantity: undefined, type: undefined }
  });

  const foodForm = useForm<FoodFormValues>({
    resolver: zodResolver(foodFormSchema),
    defaultValues: { description: "", mealType: undefined }
  });

  const todayStart = useMemo(() => startOfDay(new Date()).toISOString(), []);
  const todayEnd = useMemo(() => endOfDay(new Date()).toISOString(), []);

  const fluidIntakeQuery = useMemoFirebase(() => {
      if (!firestore || !user) return null;
      return query(
          collection(firestore, 'fluid_intake'),
          where('patientId', '==', user.uid),
          where('date', '>=', todayStart),
          where('date', '<=', todayEnd),
          orderBy('date', 'desc')
      );
  }, [firestore, user, todayStart, todayEnd]);
  
  const foodLogsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
        collection(firestore, 'food_logs'),
        where('patientId', '==', user.uid),
        where('date', '>=', todayStart),
        where('date', '<=', todayEnd),
        orderBy('date', 'desc')
    );
  }, [firestore, user, todayStart, todayEnd]);

  const { data: fluidIntake, isLoading: fluidsLoading } = useCollection<FluidIntake>(fluidIntakeQuery as any);
  const { data: foodLogs, isLoading: foodsLoading } = useCollection<FoodLog>(foodLogsQuery as any);

  const isLoading = fluidsLoading || foodsLoading;

  const totalIntake = fluidIntake?.reduce((acc, entry) => acc + entry.totalMl, 0) || 0;
  const dailyFluidLimit = 1500;
  const fluidProgress = (totalIntake / dailyFluidLimit) * 100;

  const { totalSodium, totalPotassium, totalPhosphorus } = useMemo(() => {
    return foodLogs?.reduce((acc, log) => {
        acc.totalSodium += log.nutrients?.sodiumMg || 0;
        acc.totalPotassium += log.nutrients?.potassiumMg || 0;
        acc.totalPhosphorus += log.nutrients?.phosphorusMg || 0;
        return acc;
    }, { totalSodium: 0, totalPotassium: 0, totalPhosphorus: 0 }) || { totalSodium: 0, totalPotassium: 0, totalPhosphorus: 0 };
  }, [foodLogs]);


  async function onFluidSubmit(data: IntakeFormValues) {
    if (!firestore || !user) return;
    try {
        await logFluidIntake(firestore, user.uid, data.quantity, data.type);
        toast({ title: "Intake Logged", description: `${data.quantity}mL of ${data.type} added.` });
        fluidForm.reset();
    } catch (error) {
        toast({ variant: "destructive", title: "Logging Failed" });
    }
  }

  async function onFoodSubmit(data: FoodFormValues) {
    if (!firestore || !user) return;
    try {
        await logFoodDiaryEntry(firestore, user.uid, data.mealType, data.description);
        toast({ title: "Meal Logged", description: `Your ${data.mealType.toLowerCase()} has been logged and analyzed.` });
        foodForm.reset();
    } catch (error) {
        console.error(error);
        toast({ variant: "destructive", title: "Logging Failed" });
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in-0 slide-in-from-bottom-4 duration-500">
        <CardHeader className="p-0">
            <CardTitle className="flex items-center gap-2 text-3xl font-bold"><Droplets /> Diet & Fluid Tracking</CardTitle>
            <CardDescription>Log your daily fluid intake, track dietary goals, and receive personalized tips here.</CardDescription>
        </CardHeader>
        
        <Tabs defaultValue="fluids" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="fluids">Fluid Intake</TabsTrigger>
                <TabsTrigger value="nutrition">Food Diary</TabsTrigger>
            </TabsList>
            <TabsContent value="fluids" className="space-y-6 mt-6">
                 <Card className="flex flex-col justify-between">
                    <CardHeader>
                        <CardTitle>Today's Intake</CardTitle>
                        <CardDescription>Your fluid intake against your daily limit.</CardDescription>
                    </CardHeader>
                    <CardContent className="text-center">
                        {isLoading ? <Skeleton className="h-24 w-full" /> : (
                            <>
                                <div className="text-5xl font-bold">{totalIntake} <span className="text-2xl text-muted-foreground">/ {dailyFluidLimit} mL</span></div>
                                <Progress value={fluidProgress} className="mt-2 h-3" />
                                <p className="text-sm text-muted-foreground mt-2">{dailyFluidLimit - totalIntake} mL remaining</p>
                            </>
                        )}
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>Log New Fluid</CardTitle>
                    </CardHeader>
                    <CardContent>
                       <Form {...fluidForm}>
                        <form onSubmit={fluidForm.handleSubmit(onFluidSubmit)} className="flex flex-col sm:flex-row gap-4 sm:items-end">
                            <FormField control={fluidForm.control} name="quantity" render={({ field }) => (
                                <FormItem className="flex-1 space-y-2">
                                    <FormLabel>Quantity (mL)</FormLabel>
                                    <FormControl><Input type="number" placeholder="e.g., 250" {...field} value={field.value ?? ''} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <FormField control={fluidForm.control} name="type" render={({ field }) => (
                                <FormItem className="flex-1 space-y-2">
                                    <FormLabel>Type</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="water">Water</SelectItem>
                                            <SelectItem value="juice">Juice / Soda</SelectItem>
                                            <SelectItem value="food">Food (Soup, etc.)</SelectItem>
                                            <SelectItem value="other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}/>
                            <Button size="lg" type="submit" disabled={fluidForm.formState.isSubmitting}><PlusCircle className="mr-2" /> Add</Button>
                       </form>
                       </Form>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader><CardTitle>Today's Fluid Log</CardTitle></CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader><TableRow><TableHead>Time</TableHead><TableHead>Type</TableHead><TableHead className="text-right">Quantity</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {isLoading && Array.from({length: 3}).map((_, i) => (
                                    <TableRow key={i}><TableCell><Skeleton className="h-5 w-20" /></TableCell><TableCell><Skeleton className="h-5 w-24" /></TableCell><TableCell><Skeleton className="h-5 w-16 ml-auto" /></TableCell></TableRow>
                                ))}
                                {fluidIntake?.map((item) => {
                                    const Icon = itemIcons[item.items[0].type] || Droplets;
                                    return (
                                        <TableRow key={item.id}><TableCell>{new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</TableCell><TableCell className="capitalize flex items-center gap-2"><Icon className="h-5 w-5 text-muted-foreground" />{item.items[0].type}</TableCell><TableCell className="text-right font-medium">{item.totalMl} mL</TableCell></TableRow>
                                    )
                                })}
                                {!isLoading && fluidIntake?.length === 0 && <TableRow><TableCell colSpan={3} className="h-24 text-center">No intake logged today.</TableCell></TableRow>}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="nutrition" className="space-y-6 mt-6">
                <div className="grid md:grid-cols-3 gap-4">
                    {isLoading ? <Skeleton className="h-32" /> : <NutrientCard title="Sodium" value={totalSodium} limit={2000} unit="mg" icon={Flame} />}
                    {isLoading ? <Skeleton className="h-32" /> : <NutrientCard title="Potassium" value={totalPotassium} limit={2000} unit="mg" icon={Zap} />}
                    {isLoading ? <Skeleton className="h-32" /> : <NutrientCard title="Phosphorus" value={totalPhosphorus} limit={1000} unit="mg" icon={Droplets} />}
                </div>
                <Card>
                    <CardHeader><CardTitle>Log New Meal</CardTitle><CardDescription>Describe your meal and let our AI analyze it for you.</CardDescription></CardHeader>
                    <CardContent>
                        <Form {...foodForm}>
                            <form onSubmit={foodForm.handleSubmit(onFoodSubmit)} className="space-y-4">
                                <FormField control={foodForm.control} name="mealType" render={({ field }) => (
                                    <FormItem><FormLabel>Meal Type</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl><SelectTrigger><SelectValue placeholder="Select a meal" /></SelectTrigger></FormControl>
                                            <SelectContent>
                                                <SelectItem value="Breakfast">Breakfast</SelectItem>
                                                <SelectItem value="Lunch">Lunch</SelectItem>
                                                <SelectItem value="Dinner">Dinner</SelectItem>
                                                <SelectItem value="Snack">Snack</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    <FormMessage /></FormItem>
                                )}/>
                                <FormField control={foodForm.control} name="description" render={({ field }) => (
                                    <FormItem><FormLabel>Meal Description</FormLabel>
                                    <FormControl><Textarea placeholder="e.g., 'A bowl of oatmeal with berries and nuts' or 'Grilled chicken breast with a side of steamed broccoli'" {...field} /></FormControl>
                                    <FormMessage /></FormItem>
                                )}/>
                                <Button type="submit" disabled={foodForm.formState.isSubmitting}><PlusCircle className="mr-2"/> {foodForm.formState.isSubmitting ? 'Analyzing...' : 'Log & Analyze Meal'}</Button>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader><CardTitle>Today's Food Log</CardTitle></CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader><TableRow><TableHead>Meal</TableHead><TableHead>Description</TableHead><TableHead>Sodium</TableHead><TableHead>Potassium</TableHead><TableHead>Phosphorus</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {isLoading && Array.from({length: 2}).map((_, i) => (
                                    <TableRow key={i}><TableCell><Skeleton className="h-5 w-20"/></TableCell><TableCell><Skeleton className="h-5 w-40"/></TableCell><TableCell><Skeleton className="h-5 w-16"/></TableCell><TableCell><Skeleton className="h-5 w-16"/></TableCell><TableCell><Skeleton className="h-5 w-16"/></TableCell></TableRow>
                                ))}
                                {foodLogs?.map(log => (
                                    <TableRow key={log.id}>
                                        <TableCell><Badge variant="secondary">{log.mealType}</Badge></TableCell>
                                        <TableCell className="text-muted-foreground">{log.description}</TableCell>
                                        <TableCell>{log.nutrients?.sodiumMg.toFixed(0)} mg</TableCell>
                                        <TableCell>{log.nutrients?.potassiumMg.toFixed(0)} mg</TableCell>
                                        <TableCell>{log.nutrients?.phosphorusMg.toFixed(0)} mg</TableCell>
                                    </TableRow>
                                ))}
                                {!isLoading && foodLogs?.length === 0 && <TableRow><TableCell colSpan={5} className="h-24 text-center">No meals logged today.</TableCell></TableRow>}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
    </div>
  );
}
