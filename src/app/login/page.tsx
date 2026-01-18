'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { useAuth, useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import Logo from '@/components/logo';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { createUserProfile } from '@/firebase/firestore/writes';
import type { UserRole } from '@/lib/types';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [isSignUp, setIsSignUp] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState<UserRole>('patient');

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !firestore) {
      setError('Firebase is not initialized. Please try again later.');
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      if (isSignUp) {
        // Sign up logic
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await createUserProfile(firestore, userCredential.user, { firstName, lastName, role });
        toast({
          title: 'Sign Up Successful',
          description: "Your account has been created. Redirecting...",
        });
      } else {
        // Login logic
        await signInWithEmailAndPassword(auth, email, password);
        toast({
          title: 'Login Successful',
          description: "Redirecting to your dashboard...",
        });
      }
      router.push('/dashboard');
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

  const presetLogins: { email: string, pass: string, role: UserRole}[] = [
    { email: 'patient@apollo.com', pass: 'password', role: 'patient'},
    { email: 'nurse@apollo.com', pass: 'password', role: 'nurse'},
    { email: 'doctor@apollo.com', pass: 'password', role: 'doctor'},
    { email: 'admin@apollo.com', pass: 'password', role: 'admin'},
  ];

  const handlePresetLogin = (preset: typeof presetLogins[0]) => {
    setEmail(preset.email);
    setPassword(preset.pass);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="flex flex-col gap-8 w-full max-w-sm">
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
      </div>

    </div>
  );
}
