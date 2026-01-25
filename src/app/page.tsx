'use client';

import React, { useState, useEffect } from 'react';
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
import { AlertCircle, ArrowLeft, BriefcaseMedical, ShieldCheck, Stethoscope, Users } from 'lucide-react';
import { createUserProfile } from '@/firebase/firestore/writes';
import type { User, UserRole, UserProfile } from '@/lib/types';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';

const FormSection = ({ title, description, children, delay }: { title?: string, description?: string, children: React.ReactNode, delay: number }) => (
    <div className="animate-in fade-in-0 slide-in-from-bottom-4" style={{ animationDelay: `${delay}ms`, animationFillMode: 'backwards', animationDuration: '500ms' }}>
        <CardHeader>
            {title && <CardTitle>{title}</CardTitle>}
            {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
            {children}
        </CardContent>
    </div>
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
    <Card className="w-full max-w-md animate-in fade-in-0 zoom-in-95 shadow-2xl">
      <CardHeader className="text-center p-8">
        <Avatar className="h-24 w-24 mx-auto mb-4 border-4 border-primary/20 shadow-md">
            <AvatarImage src={user.profile.profileImageUrl} alt="Avatar" />
            <AvatarFallback className="text-3xl">{user.profile.firstName?.[0]}{user.profile.lastName?.[0]}</AvatarFallback>
        </Avatar>
        <CardTitle className="text-3xl">Welcome, {user.profile.firstName}!</CardTitle>
        <CardDescription className="text-lg">You are logged in as a {user.role}.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 px-8">
        {dashboards.map((d) => (
          <Button key={d.href} onClick={() => handleNavigation(d.href)} size="lg" className="text-lg py-6">
            {d.label}
          </Button>
        ))}
      </CardContent>
      <CardFooter className="px-8 pb-8 pt-4">
        <Button variant="link" onClick={onLogout} className="w-full">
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
  const [signupStep, setSignupStep] = useState(0);

  // Common state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState<UserRole>('patient');
  
  // Patient-specific state
  const [dateOfBirth, setDateOfBirth] = useState<Date>();
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other' | 'Prefer not to say'>('Male');
  const [dialysisType, setDialysisType] = useState<'Hemodialysis' | 'Peritoneal' | undefined>();
  const [currentWeight, setCurrentWeight] = useState('');
  const [allergies, setAllergies] = useState('');
  const [comorbidities, setComorbidities] = useState('');
  const [bloodType, setBloodType] = useState('');
  const [phone, setPhone] = useState('');
  const [street1, setStreet1] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [dobYear, setDobYear] = useState<number | undefined>();
  const [dobMonth, setDobMonth] = useState<number | undefined>();
  const [dobDay, setDobDay] = useState<number | undefined>();


  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState<User | null>(null);
  
  const resetFormStates = () => {
    setEmail('');
    setPassword('');
    setFirstName('');
    setLastName('');
    setDateOfBirth(undefined);
    setGender('Male');
    setDialysisType(undefined);
    setCurrentWeight('');
    setAllergies('');
    setComorbidities('');
    setBloodType('');
    setPhone('');
    setStreet1('');
    setCity('');
    setState('');
    setZipCode('');
    setDobYear(undefined);
    setDobMonth(undefined);
    setDobDay(undefined);
    setError(null);
  };


  useEffect(() => {
    if (dobYear && dobMonth && dobDay) {
      const daysInMonth = new Date(dobYear, dobMonth, 0).getDate();
      if (dobDay > daysInMonth) {
          setDateOfBirth(undefined);
      } else {
          setDateOfBirth(new Date(dobYear, dobMonth - 1, dobDay));
      }
    } else {
      setDateOfBirth(undefined);
    }
  }, [dobYear, dobMonth, dobDay]);

  const totalPatientSteps = 3;

  const createUser = async () => {
    if (!auth || !firestore) {
        setError('Firebase is not initialized.');
        return;
    }

    setIsLoading(true);
    const trimmedEmail = email.trim();

    try {
        let profileData: Omit<UserProfile, 'profileImageUrl' | 'primaryEmail'>;

        if (role === 'patient') {
            profileData = {
                firstName,
                lastName,
                dateOfBirth: dateOfBirth!.toISOString(),
                gender,
                primaryPhone: phone,
                address: { street1, city, state, zipCode, country: 'USA' },
                comorbidities: comorbidities.split(',').map(c => ({ condition: c.trim() })).filter(c => c.condition),
                allergies: allergies.split(',').map(a => ({ allergen: a.trim(), reaction: 'Unknown', severity: 'Mild' })).filter(a => a.allergen),
                dialysisType,
                currentDryWeight: Number(currentWeight) || undefined,
                bloodType: bloodType,
            };
        } else {
            profileData = {
                firstName,
                lastName,
                // These are defaults for non-patient roles.
                dateOfBirth: new Date('1990-01-01').toISOString(),
                gender: 'Prefer not to say',
            };
        }

        const userCredential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        const userId = userCredential.user.uid;
        await createUserProfile(firestore, userCredential.user, profileData, role);

        toast({
          title: 'Sign Up Successful',
          description: "Your account has been created. Please select a dashboard.",
        });

        const userRef = doc(firestore, 'users', userId);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
            setLoggedInUser({ id: userSnap.id, ...userSnap.data() } as User);
        } else {
            setError('User profile not found after creation. Please contact support.');
            if (auth) await auth.signOut();
        }

    } catch (err: any) {
        let errorMessage = 'An unknown error occurred.';
        if (err.code) {
            switch (err.code) {
                case 'auth/email-already-in-use': errorMessage = 'An account with this email address already exists.'; break;
                case 'auth/weak-password': errorMessage = 'The password is too weak. Please use at least 6 characters.'; break;
                case 'auth/invalid-email': errorMessage = 'Please enter a valid email address.'; break;
                default: errorMessage = `Failed to sign up. Please check your details.`; break;
            }
        }
        setError(errorMessage);
    } finally {
        setIsLoading(false);
    }
  };


  const handleSignup = async () => {
    setError(null);

    // Step 0 -> 1: Role Selection
    if (signupStep === 0) {
        if (!role) {
            setError("Please select a role to continue.");
            return;
        }
        setSignupStep(1);
        return;
    }

    // Step 1: Account Info (All roles)
    if (signupStep === 1) {
        if (!email.trim() || !password || !firstName.trim() || !lastName.trim()) {
            setError("Please fill all required fields for your account.");
            return;
        }
        if (role === 'patient') {
            if (!dateOfBirth) {
                setError("Please provide a valid date of birth.");
                return;
            }
            setSignupStep(2); // Move patient to next step
        } else {
            // For other roles, this is the final step
            await createUser();
        }
        return;
    }

    if (role === 'patient') {
        // Step 2: Medical Basics -> Step 3
        if (signupStep === 2) {
            setSignupStep(3);
            return;
        }

        // Step 3: Contact Info & Final Submission
        if (signupStep === 3) {
            if (!phone || !street1 || !city || !state || !zipCode) {
                 setError('Please complete all contact information fields.');
                 return;
            }
            await createUser(); // Final step for patient
            return;
        }
    }
  };

  const handleLogin = async () => {
    if (!auth || !firestore) {
      setError('Firebase is not initialized.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    const trimmedEmail = email.trim();

    try {
        const userCredential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        const userRef = doc(firestore, 'users', userCredential.user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
            setLoggedInUser({ id: userSnap.id, ...userSnap.data() } as User);
            toast({ title: 'Login Successful', description: "Please select your dashboard." });
        } else {
            setError('User profile not found. Please contact support.');
            if (auth) await auth.signOut();
        }
    } catch (err: any) {
        let errorMessage = 'An unknown error occurred.';
        if (err.code) {
            switch (err.code) {
                case 'auth/user-not-found':
                case 'auth/wrong-password':
                case 'auth/invalid-credential':
                    errorMessage = 'Invalid email or password. Please try again.';
                    break;
                case 'auth/invalid-email':
                    errorMessage = 'Please enter a valid email address.';
                    break;
                case 'auth/too-many-requests':
                    errorMessage = 'Too many failed attempts. Please try again later.';
                    break;
                default:
                    errorMessage = `Failed to sign in. Please check your details.`;
                    break;
            }
        }
        setError(errorMessage);
    } finally {
        setIsLoading(false);
    }
  }

  const handlePrimaryAction = (e: React.FormEvent) => {
      e.preventDefault();
      if (isSignUp) {
          handleSignup();
      } else {
          handleLogin();
      }
  };
  
  const handleLogout = () => {
    if (auth) auth.signOut();
    setLoggedInUser(null);
    resetFormStates();
  };
  
  const getPrimaryButtonText = () => {
    if (isLoading) return 'Processing...';
    if (!isSignUp) return 'Sign In';

    // Signup Flow
    if (signupStep === 0) return 'Next';
    if (role === 'patient' && signupStep < totalPatientSteps) return 'Next';
    
    return 'Create Account';
  };
  
  const renderPatientSignup = () => (
    <>
      <Progress value={(signupStep / totalPatientSteps) * 100} className="w-full h-2 mb-4" />
      
      {signupStep === 1 && (
         <FormSection title="Step 1: Account Setup" description="Create your login and tell us who you are." delay={100}>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
            <div className="space-y-2"><Label>Password</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
            <div className="space-y-2"><Label>First Name</Label><Input value={firstName} onChange={(e) => setFirstName(e.target.value)} required /></div>
            <div className="space-y-2"><Label>Last Name</Label><Input value={lastName} onChange={(e) => setLastName(e.target.value)} required /></div>
            <div className="space-y-2 col-span-full">
                <Label>Date of Birth</Label>
                <div className="grid grid-cols-3 gap-4">
                    <Select onValueChange={(v) => setDobMonth(Number(v))} value={dobMonth?.toString()}>
                        <SelectTrigger><SelectValue placeholder="Month" /></SelectTrigger>
                        <SelectContent>
                            {Array.from({ length: 12 }, (_, i) => (
                                <SelectItem key={i + 1} value={(i + 1).toString()}>
                                    {new Date(0, i).toLocaleString('default', { month: 'long' })}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select onValueChange={(v) => setDobDay(Number(v))} value={dobDay?.toString()}>
                        <SelectTrigger><SelectValue placeholder="Day" /></SelectTrigger>
                        <SelectContent>
                            {Array.from({ length: 31 }, (_, i) => (
                                <SelectItem key={i + 1} value={(i + 1).toString()}>
                                    {i + 1}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select onValueChange={(v) => setDobYear(Number(v))} value={dobYear?.toString()}>
                        <SelectTrigger><SelectValue placeholder="Year" /></SelectTrigger>
                        <SelectContent>
                            {Array.from({ length: 101 }, (_, i) => new Date().getFullYear() - 18 - i).map(year => (
                                <SelectItem key={year} value={year.toString()}>
                                    {year}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div className="space-y-2 col-span-full">
                <Label>Gender</Label>
                <Select onValueChange={(v) => setGender(v as any)} defaultValue={gender}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem><SelectItem value="Other">Other</SelectItem><SelectItem value="Prefer not to say">Prefer not to say</SelectItem></SelectContent>
                </Select>
            </div>
        </FormSection>
      )}

      {signupStep === 2 && (
        <FormSection title="Step 2: Medical Basics" description="Please provide some essential health information." delay={100}>
             <div className="space-y-2 col-span-full">
                <Label>Dialysis Type</Label>
                <Select onValueChange={(v) => setDialysisType(v as any)} value={dialysisType}>
                    <SelectTrigger><SelectValue placeholder="Select type"/></SelectTrigger>
                    <SelectContent><SelectItem value="Hemodialysis">Hemodialysis</SelectItem><SelectItem value="Peritoneal">Peritoneal</SelectItem></SelectContent>
                </Select>
            </div>
            <div className="space-y-2"><Label>Current Dry Weight (kg)</Label><Input type="number" value={currentWeight} onChange={(e) => setCurrentWeight(e.target.value)} /></div>
            <div className="space-y-2"><Label>Blood Type</Label><Input value={bloodType} onChange={(e) => setBloodType(e.target.value)} placeholder="e.g. O+"/></div>
            <div className="space-y-2 col-span-full"><Label>Allergies (comma-separated)</Label><Textarea value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="e.g., Penicillin, Peanuts" /></div>
            <div className="space-y-2 col-span-full"><Label>Existing Conditions (comma-separated)</Label><Textarea value={comorbidities} onChange={(e) => setComorbidities(e.target.value)} placeholder="e.g., Diabetes, Hypertension" /></div>
        </FormSection>
      )}

      {signupStep === 3 && (
         <FormSection title="Step 3: Contact Info" description="How can we reach you?" delay={100}>
            <div className="space-y-2"><Label>Phone Number</Label><Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required /></div>
            <div className="space-y-2"><Label>Street Address</Label><Input value={street1} onChange={(e) => setStreet1(e.target.value)} required /></div>
            <div className="space-y-2"><Label>City</Label><Input value={city} onChange={(e) => setCity(e.target.value)} required /></div>
            <div className="space-y-2"><Label>State</Label><Input value={state} onChange={(e) => setState(e.target.value)} required /></div>
            <div className="space-y-2"><Label>ZIP Code</Label><Input value={zipCode} onChange={(e) => setZipCode(e.target.value)} required /></div>
        </FormSection>
      )}
    </>
  );

  const renderOtherSignup = () => (
      <FormSection title="Create Your Account" description={`Complete the fields below to register as a ${role}.`} delay={100}>
        <div className="space-y-2"><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div className="space-y-2"><Label>Password</Label><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
        <div className="space-y-2"><Label>First Name</Label><Input value={firstName} onChange={(e) => setFirstName(e.target.value)} required /></div>
        <div className="space-y-2"><Label>Last Name</Label><Input value={lastName} onChange={(e) => setLastName(e.target.value)} required /></div>
      </FormSection>
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 from-primary/10 to-background bg-gradient-to-br">
      <div className="flex flex-col gap-4 w-full max-w-md">
        {loggedInUser ? (
            <DashboardSelectionCard user={loggedInUser} onLogout={handleLogout} />
        ) : (
          <Card className="w-full shadow-2xl animate-in fade-in-0 zoom-in-95">
            <CardHeader className="text-center">
                <Logo className="mx-auto" />
                <CardTitle className="text-2xl font-bold mt-4">
                    {isSignUp ? 'Create Your Apollo Account' : 'Welcome to Apollo'}
                </CardTitle>
                <CardDescription>
                    {isSignUp ? 'A few details to get you set up.' : 'Sign in to manage your dialysis care.'}
                </CardDescription>
            </CardHeader>
            <CardContent>
            <form onSubmit={handlePrimaryAction} className="space-y-6">
                {error && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>{isSignUp ? 'Sign Up' : 'Login'} Failed</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
                )}

                {!isSignUp ? (
                   <div className="space-y-4">
                      <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input id="email" type="email" placeholder="name@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} />
                      </div>
                      <div className="space-y-2">
                          <Label htmlFor="password">Password</Label>
                          <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading} />
                      </div>
                   </div>
                ) : (
                  <>
                  {signupStep === 0 && (
                      <div className="animate-in fade-in-0 slide-in-from-bottom-4 space-y-4">
                          <Label className="text-center block">First, tell us who you are.</Label>
                          <RadioGroup defaultValue="patient" value={role} onValueChange={(v: UserRole) => { setRole(v); }} className="grid grid-cols-2 gap-4 pt-1">
                            <div>
                                <RadioGroupItem value="patient" id="role-patient" className="sr-only peer" />
                                <Label htmlFor="role-patient" className="flex flex-col items-center justify-center gap-2 rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                                    <Users className="h-8 w-8" />
                                    Patient
                                </Label>
                            </div>
                             <div>
                                <RadioGroupItem value="nurse" id="role-nurse" className="sr-only peer" />
                                <Label htmlFor="role-nurse" className="flex flex-col items-center justify-center gap-2 rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                                    <Stethoscope className="h-8 w-8" />
                                    Nurse
                                </Label>
                            </div>
                             <div>
                                <RadioGroupItem value="doctor" id="role-doctor" className="sr-only peer" />
                                <Label htmlFor="role-doctor" className="flex flex-col items-center justify-center gap-2 rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                                    <BriefcaseMedical className="h-8 w-8" />
                                    Doctor
                                </Label>
                            </div>
                             <div>
                                <RadioGroupItem value="admin" id="role-admin" className="sr-only peer" />
                                <Label htmlFor="role-admin" className="flex flex-col items-center justify-center gap-2 rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer">
                                    <ShieldCheck className="h-8 w-8" />
                                    Admin
                                </Label>
                            </div>
                          </RadioGroup>
                      </div>
                  )}

                  {signupStep > 0 && (
                    role === 'patient' ? renderPatientSignup() : renderOtherSignup()
                  )}
                  </>
                )}
                
                <CardFooter className="flex flex-col gap-4 p-0 pt-2">
                   <div className="w-full flex items-center gap-2">
                     {(isSignUp && signupStep > 0) && <Button type="button" variant="outline" size="lg" onClick={() => setSignupStep(prev => prev - 1)}><ArrowLeft/>Back</Button>}
                     <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                       {getPrimaryButtonText()}
                     </Button>
                   </div>
                    <Button type="button" variant="link" size="sm" onClick={() => { setIsSignUp(!isSignUp); setSignupStep(0); resetFormStates(); }}>
                    {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
                    </Button>
                </CardFooter>
            </form>
            {!isSignUp && (
                <>
                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-card px-2 text-muted-foreground">
                                Quick Login (Demo)
                            </span>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" onClick={() => { setEmail('patient@apollo.com'); setPassword('password'); }}><Users className="mr-2 h-4 w-4" />Patient</Button>
                        <Button variant="outline" onClick={() => { setEmail('nurse@apollo.com'); setPassword('password'); }}><Stethoscope className="mr-2 h-4 w-4" />Nurse</Button>
                        <Button variant="outline" onClick={() => { setEmail('doctor@apollo.com'); setPassword('password'); }}><BriefcaseMedical className="mr-2 h-4 w-4" />Doctor</Button>
                        <Button variant="outline" onClick={() => { setEmail('admin@apollo.com'); setPassword('password'); }}><ShieldCheck className="mr-2 h-4 w-4" />Admin</Button>
                    </div>
                    <p className="mt-3 text-center text-xs text-muted-foreground">
                        <b>Note:</b> Use the 'Sign Up' flow to create these users first. Use '<b>password</b>' as the password.
                    </p>
                </>
            )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
