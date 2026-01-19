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
import type { User, UserRole, UserProfile } from '@/lib/types';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';

const FormSection = ({ title, description, children, delay }: { title?: string, description?: string, children: React.ReactNode, delay: number }) => (
    <Card className="animate-in fade-in-0 slide-in-from-bottom-4" style={{ animationDelay: `${delay}ms`, animationFillMode: 'backwards', animationDuration: '500ms' }}>
        {(title || description) && (
            <CardHeader>
                {title && <CardTitle>{title}</CardTitle>}
                {description && <CardDescription>{description}</CardDescription>}
            </CardHeader>
        )}
        <CardContent className="space-y-4">
            {children}
        </CardContent>
    </Card>
);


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
  
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('patient');
  
  // Personal Info
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState<Date>();
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other' | 'Prefer not to say'>('Male');
  
  // Contact Info
  const [phone, setPhone] = useState('');
  const [street1, setStreet1] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');

  // Medical Info
  const [comorbidities, setComorbidities] = useState('');
  const [allergies, setAllergies] = useState('');
  const [bloodType, setBloodType] = useState('');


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
        
        const profileData: Omit<UserProfile, 'profileImageUrl' | 'primaryEmail'> = {
            firstName,
            lastName,
            dateOfBirth: dateOfBirth.toISOString(),
            gender,
            primaryPhone: phone,
            address: { street1, city, state, zipCode, country: 'USA' },
            comorbidities: comorbidities.split(',').map(s => ({ condition: s.trim() })).filter(c => c.condition),
            allergies: allergies.split(',').map(s => ({ allergen: s.trim(), reaction: 'Unknown', severity: 'Mild' })).filter(a => a.allergen),
            bloodType,
        };

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        userId = userCredential.user.uid;
        await createUserProfile(firestore, userCredential.user, profileData, role);
        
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
      <div className="flex flex-col gap-8 w-full max-w-md">
        {loggedInUser ? (
            <DashboardSelectionCard user={loggedInUser} onLogout={handleLogout} />
        ) : (
            <>
                <div className="flex flex-col items-center text-center">
                    <Logo />
                    <h1 className="text-2xl font-bold mt-4">
                        {isSignUp ? 'Create Your Apollo Account' : 'Welcome to Apollo'}
                    </h1>
                    <p className="text-muted-foreground">
                        {isSignUp ? 'A few more details to get you set up.' : 'Sign in to manage your dialysis care.'}
                    </p>
                </div>
                
                <form onSubmit={handleAuthAction} className="space-y-6">
                   {error && (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>{isSignUp ? 'Sign Up' : 'Login'} Failed</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                    )}

                    <FormSection delay={100}>
                         <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" placeholder="name@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading} />
                        </div>
                    </FormSection>
                    
                    {isSignUp && (
                    <>
                        <FormSection title="Personal Details" delay={200}>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="firstName">First Name</Label>
                                    <Input id="firstName" required value={firstName} onChange={(e) => setFirstName(e.target.value)} disabled={isLoading} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="lastName">Last Name</Label>
                                    <Input id="lastName" required value={lastName} onChange={(e) => setLastName(e.target.value)} disabled={isLoading} />
                                </div>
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
                                <Select onValueChange={(v) => setGender(v as any)} defaultValue={gender}>
                                    <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Male">Male</SelectItem>
                                        <SelectItem value="Female">Female</SelectItem>
                                        <SelectItem value="Other">Other</SelectItem>
                                        <SelectItem value="Prefer not to say">Prefer not to say</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </FormSection>

                        <FormSection title="Contact Information" delay={300}>
                             <div className="space-y-2">
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} disabled={isLoading} />
                             </div>
                             <div className="space-y-2">
                                <Label htmlFor="street1">Address</Label>
                                <Input id="street1" placeholder="Street Address" value={street1} onChange={(e) => setStreet1(e.target.value)} disabled={isLoading} />
                             </div>
                             <div className="grid grid-cols-3 gap-4">
                                <Input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} disabled={isLoading} />
                                <Input placeholder="State" value={state} onChange={(e) => setState(e.target.value)} disabled={isLoading} />
                                <Input placeholder="ZIP Code" value={zipCode} onChange={(e) => setZipCode(e.target.value)} disabled={isLoading} />
                             </div>
                        </FormSection>

                         <FormSection title="Critical Medical Information" delay={400}>
                              <div className="space-y-2">
                                <Label htmlFor="bloodType">Blood Type</Label>
                                <Input id="bloodType" placeholder="e.g., O+" value={bloodType} onChange={(e) => setBloodType(e.target.value)} disabled={isLoading} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="allergies">Allergies (comma-separated)</Label>
                                <Textarea id="allergies" placeholder="e.g., Penicillin, Peanuts" value={allergies} onChange={(e) => setAllergies(e.target.value)} disabled={isLoading} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="comorbidities">Existing Conditions (comma-separated)</Label>
                                <Textarea id="comorbidities" placeholder="e.g., Diabetes, Hypertension" value={comorbidities} onChange={(e) => setComorbidities(e.target.value)} disabled={isLoading} />
                            </div>
                        </FormSection>
                         <FormSection title="Account Role" delay={500}>
                            <RadioGroup defaultValue="patient" value={role} onValueChange={(v: UserRole) => setRole(v)} className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-1">
                                <div><Label className="flex items-center gap-2 p-3 border rounded-md has-[:checked]:bg-accent has-[:checked]:border-primary"><RadioGroupItem value="patient" id="role-patient" /> Patient</Label></div>
                                <div><Label className="flex items-center gap-2 p-3 border rounded-md has-[:checked]:bg-accent has-[:checked]:border-primary"><RadioGroupItem value="nurse" id="role-nurse" /> Nurse</Label></div>
                                <div><Label className="flex items-center gap-2 p-3 border rounded-md has-[:checked]:bg-accent has-[:checked]:border-primary"><RadioGroupItem value="doctor" id="role-doctor" /> Doctor</Label></div>
                                <div><Label className="flex items-center gap-2 p-3 border rounded-md has-[:checked]:bg-accent has-[:checked]:border-primary"><RadioGroupItem value="admin" id="role-admin" /> Admin</Label></div>
                            </RadioGroup>
                         </FormSection>
                    </>
                    )}
                    
                    <CardFooter className="flex flex-col gap-4 p-0 pt-6">
                        <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                        {isLoading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Sign In')}
                        </Button>
                        <Button type="button" variant="link" size="sm" onClick={() => { setIsSignUp(!isSignUp); setError(null); }}>
                        {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                        </Button>
                    </CardFooter>
                </form>
            </>
        )}
      </div>

    </div>
  );
}
