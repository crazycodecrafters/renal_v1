import { Button } from '@/components/ui/button';
import Logo from '@/components/logo';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Bot, BarChart3, Users } from 'lucide-react';

const features = [
  {
    icon: <Users className="w-8 h-8 text-primary" />,
    title: 'Comprehensive Patient Management',
    description: 'Track dialysis sessions, medications, fluid intake, and symptoms with an intuitive interface for patients, nurses, and doctors.',
  },
  {
    icon: <Bot className="w-8 h-8 text-primary" />,
    title: 'AI-Powered Risk Assessment',
    description: 'Leverage Gemini for clinical decision support and risk prediction, with clinician-in-the-loop for approval.',
  },
  {
    icon: <BarChart3 className="w-8 h-8 text-primary" />,
    title: 'Real-Time Monitoring',
    description: 'Dashboards provide nurses and doctors with real-time monitoring of patient vitals and alert management.',
  },
  {
    icon: <ShieldCheck className="w-8 h-8 text-primary" />,
    title: 'HIPAA-Compliant Security',
    description: 'Secure authentication, role-based access, and immutable audit logs ensure data privacy and compliance.',
  },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <div className="mr-4 flex items-center">
            <Logo className="w-8 h-8" />
            <span className="ml-2 font-bold">Apollo Dialysis Manager</span>
          </div>
          <div className="flex flex-1 items-center justify-end space-x-2">
            <nav className="flex items-center">
              <Button asChild variant="ghost">
                <Link href="/login">Sign In</Link>
              </Button>
              <Button asChild>
                <Link href="/login">Get Started</Link>
              </Button>
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <section className="w-full py-20 md:py-32 lg:py-40">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-12">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                    Intelligent Dialysis Management, Reimagined
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Apollo provides a secure, AI-powered platform for patients, nurses, and doctors to manage hemodialysis care with confidence.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/login">Login to Dashboard</Link>
                  </Button>
                </div>
              </div>
              <Image
                src="https://picsum.photos/seed/hero/600/400"
                width="600"
                height="400"
                alt="Hero"
                data-ai-hint="medical dashboard"
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover object-center sm:w-full"
              />
            </div>
          </div>
        </section>

        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Features for a Healthier Tomorrow</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  A comprehensive suite of tools designed for every role in the care journey.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-2 mt-12">
              {features.map((feature) => (
                <div key={feature.title} className="flex items-start gap-4">
                  <div className="bg-primary/10 p-3 rounded-full">
                    {feature.icon}
                  </div>
                  <div className="grid gap-1">
                    <h3 className="text-lg font-bold">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 Apollo Dialysis Manager. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Terms of Service
          </Link>
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}