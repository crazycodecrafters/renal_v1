'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useAuth, useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import Logo from '@/components/logo';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle, Calendar as CalendarIcon } from 'lucide-react';
import { createUserProfile } from '@/firebase/firestore/writes';
import type { User, UserRole } from '@/lib/types';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';


function DashboardSelectionCard({ user, onLogout }: { user: User; onLogout: () => void }) {
  const router = useRouter();

  const handleNavigation = (path: string) => {
    router.push(path);
  };

  const availableDashboards: Record<UserRole, { href: string; label: string }[]> = {
    patient: [{ href: '/dashboard/patient', label: 'Go to Patient Dashboard' }],
    nurse: [{ href: '/dashboard/nurse', label: 'Go to Nurse Dashboard' }],
    doctor: [{ href: '/dashboard/doctor', label: 'Go to Doctor Dashboard' }],
    admin: [
      { href: '/dashboard/admin', label: 'Admin Dashboard' },
      { href: '/dashboard/doctor', label: 'Doctor View' },
      { href: '/dashboard/nurse', label: 'Nurse View' },
    ],
  };

  const dashboards = availableDashboards[user.role] || [];

  return (
    <Card className="w-full max-w-sm animate-in fade-in-0 zoom-in-95">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4">
            <Avatar className="h-16 w-16">
                <AvatarImage src={user.profile.profileImageUrl} alt="Avatar" />
                <AvatarFallback>{user.profile.firstName?.[0]}{user.profile.lastName?.[0]}</AvatarFallback>
            </Avatar>
        </div>
        <CardTitle>Welcome, {user.profile.firstName}!</CardTitle>
        <CardDescription>You are logged in as a {user.role}. Select a dashboard to continue.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {dashboards.map((d) => (
          <Button key={d.href} onClick={() => handleNavigation(d.href)} size="lg">
            {d.label}
          </Button>
        ))}
      </CardContent>
      <CardFooter className="flex-col gap-4 pt-4">
        <Button variant="link" onClick={onLogout}>
          Not you? Log out
        </Button>
      </CardFooter>
    </Card>
  );
}


export default function Page() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [isSignUp, setIsSignUp] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState<Date>();
  const [gender, setGender] = useState<'M' | 'F' | 'Other'>('M');
  const [comorbidities, setComorbidities] = useState('');
  const [role, setRole] = useState<UserRole>('patient');

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !firestore) {
      setError('Firebase is not initialized. Please try again later.');
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      let userId: string;
      if (isSignUp) {
        if (!dateOfBirth) {
            setError('Please provide your date of birth.');
            setIsLoading(false);
            return;
        }
        // Sign up logic
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        userId = userCredential.user.uid;
        await createUserProfile(firestore, userCredential.user, { 
            firstName, 
            lastName, 
            role,
            dateOfBirth: dateOfBirth.toISOString(),
            gender,
            phone,
            comorbidities: comorbidities.split(',').map(s => s.trim()).filter(s => s.length > 0)
        });
        
        toast({
          title: 'Sign Up Successful',
          description: "Your account has been created. Please select a dashboard.",
        });

      } else {
        // Login logic
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        userId = userCredential.user.uid;
        toast({
          title: 'Login Successful',
          description: "Please select your dashboard.",
        });
      }

      // Fetch user profile after login or sign up
      const userRef = doc(firestore, 'users', userId);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        setLoggedInUser({ id: userSnap.id, ...userSnap.data() } as User);
      } else {
         setError('User profile not found. Please contact support.');
         if (auth) await auth.signOut();
      }

    } catch (err: any) {
      console.error('Firebase Authentication Error:', err);
      let errorMessage = 'An unknown error occurred.';
      if (err.code) {
        switch (err.code) {
          case 'auth/user-not-found':
          case 'auth/wrong-password':
          case 'auth/invalid-credential':
            errorMessage = 'Invalid email or password. Please try again.';
            break;
          case 'auth/email-already-in-use':
            errorMessage = 'An account with this email address already exists.';
            break;
          case 'auth/weak-password':
            errorMessage = 'The password is too weak. Please use at least 6 characters.';
            break;
          case 'auth/invalid-email':
            errorMessage = 'Please enter a valid email address.';
            break;
          case 'auth/too-many-requests':
             errorMessage = 'Too many failed attempts. Please try again later.';
             break;
          default:
            errorMessage = `Failed to ${isSignUp ? 'sign up' : 'sign in'}. Please check your details.`;
            break;
        }
      }
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleLogout = () => {
    if (auth) auth.signOut();
    setLoggedInUser(null);
    setEmail('');
    setPassword('');
    setError(null);
  };

  const presetLogins: { email: string; pass: string, role: UserRole }[] = [
    { email: 'patient@apollo.com', pass: 'password', role: 'patient' },
    { email: 'nurse@apollo.com', pass: 'password', role: 'nurse' },
    { email: 'doctor@apollo.com', pass: 'password', role: 'doctor' },
    { email: 'admin@apollo.com', pass: 'password', role: 'admin' },
  ];

  const handlePresetLogin = (preset: typeof presetLogins[0]) => {
    setEmail(preset.email);
    setPassword(preset.pass);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="flex flex-col gap-8 w-full max-w-sm">
        {loggedInUser ? (
            <DashboardSelectionCard user={loggedInUser} onLogout={handleLogout} />
        ) : (
            <>
            <Card>
                <form onSubmit={handleAuthAction}>
                <CardHeader className="text-center">
                    <div className="mx-auto mb-4 flex justify-center">
                    <Logo />
                    </div>
                    <CardTitle className="text-2xl">
                    {isSignUp ? 'Create an Account' : 'Apollo Dialysis Manager'}
                    </CardTitle>
                    <CardDescription>
                    {isSignUp ? 'Enter your details to get started.' : 'Sign in to your account'}
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {error && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>{isSignUp ? 'Sign Up' : 'Login'} Failed</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                    )}
                    
                    {isSignUp && (
                    <>
                        <div className="flex gap-4">
                            <div className="space-y-2 flex-1">
                                <Label htmlFor="firstName">First Name</Label>
                                <Input id="firstName" required value={firstName} onChange={(e) => setFirstName(e.target.value)} disabled={isLoading} />
                            </div>
                            <div className="space-y-2 flex-1">
                                <Label htmlFor="lastName">Last Name</Label>
                                <Input id="lastName" required value={lastName} onChange={(e) => setLastName(e.target.value)} disabled={isLoading} />
                            </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone Number</Label>
                          <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} disabled={isLoading} />
                        </div>
                        <div className="space-y-2">
                          <Label>Date of Birth</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-full justify-start text-left font-normal",
                                  !dateOfBirth && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {dateOfBirth ? format(dateOfBirth, "PPP") : <span>Pick a date</span>}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                              <Calendar
                                mode="single"
                                selected={dateOfBirth}
                                onSelect={setDateOfBirth}
                                captionLayout="dropdown-buttons"
                                fromYear={1920}
                                toYear={new Date().getFullYear()}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                        <div className="space-y-2">
                            <Label>Gender</Label>
                            <RadioGroup value={gender} onValueChange={(v) => setGender(v as 'M' | 'F' | 'Other')} className="flex gap-4 pt-1">
                                <div className="flex items-center space-x-2"><RadioGroupItem value="M" id="gender-m" /><Label htmlFor="gender-m">Male</Label></div>
                                <div className="flex items-center space-x-2"><RadioGroupItem value="F" id="gender-f" /><Label htmlFor="gender-f">Female</Label></div>
                                <div className="flex items-center space-x-2"><RadioGroupItem value="Other" id="gender-o" /><Label htmlFor="gender-o">Other</Label></div>
                            </RadioGroup>
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="comorbidities">Comorbidities (comma-separated)</Label>
                            <Textarea id="comorbidities" placeholder="e.g., Diabetes, Hypertension" value={comorbidities} onChange={(e) => setComorbidities(e.target.value)} disabled={isLoading} />
                        </div>
                        <div className="space-y-2">
                            <Label>Role</Label>
                            <RadioGroup defaultValue="patient" value={role} onValueChange={(v: UserRole) => setRole(v)} className="flex gap-4 pt-1">
                                <div className="flex items-center space-x-2"><RadioGroupItem value="patient" id="role-patient" /><Label htmlFor="role-patient">Patient</Label></div>
                                <div className="flex items-center space-x-2"><RadioGroupItem value="nurse" id="role-nurse" /><Label htmlFor="role-nurse">Nurse</Label></div>
                                <div className="flex items-center space-x-2"><RadioGroupItem value="doctor" id="role-doctor" /><Label htmlFor="role-doctor">Doctor</Label></div>
                                <div className="flex items-center space-x-2"><RadioGroupItem value="admin" id="role-admin" /><Label htmlFor="role-admin">Admin</Label></div>
                            </RadioGroup>
                        </div>
                    </>
                    )}

                    <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="name@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} />
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading} />
                    </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-4">
                    <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? 'Processing...' : (isSignUp ? 'Sign Up' : 'Sign In')}
                    </Button>
                    <Button type="button" variant="link" size="sm" onClick={() => { setIsSignUp(!isSignUp); setError(null); }}>
                    {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                    </Button>
                </CardFooter>
                </form>
            </Card>
            
            <Card>
                <CardHeader>
                <CardTitle className="text-lg">Demo Accounts</CardTitle>
                <CardDescription>First, create these users via the sign-up form above. Then, click to pre-fill credentials for easy login.</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-2">
                {presetLogins.map(p => (
                    <Button key={p.role} variant="outline" size="sm" onClick={() => handlePresetLogin(p)}>
                    Log in as <span className="font-bold capitalize ml-1">{p.role}</span>
                    </Button>
                ))}
                </CardContent>
            </Card>
            </>
        )}
      </div>

    </div>
  );
}
