import Link from 'next/link';
import {
  Home,
  Users,
  BriefcaseMedical,
  Stethoscope,
  Settings,
  ShieldCheck,
  BarChart3,
  LogOut,
  Bot,
  HeartPulse,
  FlaskConical,
  Pill,
  BookOpen,
  MessageSquare,
  Calendar,
  Droplets,
} from 'lucide-react';
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter, SidebarGroup, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem } from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { usePathname } from 'next/navigation';
import type { User, UserRole } from '@/lib/types';
import Logo from '../logo';


interface NavItem {
  href: string;
  icon: React.ElementType;
  label: string;
  roles: UserRole[];
  subItems?: NavItem[];
}

const navItems: NavItem[] = [
  // Patient
  { href: '/dashboard/patient', icon: Home, label: 'Dashboard', roles: ['patient'] },
  { href: '/dashboard/patient/sessions', icon: HeartPulse, label: 'Treatment Sessions', roles: ['patient'] },
  { href: '/dashboard/patient/medications', icon: Pill, label: 'Medications', roles: ['patient'] },
  { href: '/dashboard/patient/fluids', icon: Droplets, label: 'Diet & Fluids', roles: ['patient'] },
  { href: '/dashboard/patient/symptoms', icon: HeartPulse, label: 'Symptoms', roles: ['patient'] },
  { href: '/dashboard/patient/appointments', icon: Calendar, label: 'Appointments', roles: ['patient'] },
  { href: '/dashboard/patient/messages', icon: MessageSquare, label: 'Messages', roles: ['patient'] },
  { href: '/dashboard/patient/education', icon: BookOpen, label: 'Education', roles: ['patient'] },
  
  // Nurse
  { href: '/dashboard/nurse', icon: Home, label: 'Dashboard', roles: ['nurse'] },
  { href: '/dashboard/nurse/patients', icon: Users, label: 'Patients', roles: ['nurse'] },
  { href: '/dashboard/nurse/alerts', icon: ShieldCheck, label: 'Alerts', roles: ['nurse'] },

  // Doctor
  { href: '/dashboard/doctor', icon: Home, label: 'Dashboard', roles: ['doctor'] },
  { href: '/dashboard/doctor/patients', icon: Users, label: 'Patients', roles: ['doctor'] },
  { href: '/dashboard/doctor/ai-review', icon: Bot, label: 'AI Review', roles: ['doctor'] },

  // Admin
  { href: '/dashboard/admin', icon: Home, label: 'Dashboard', roles: ['admin'] },
  { href: '/dashboard/admin/users', icon: Users, label: 'User Management', roles: ['admin'] },
  { href: '/dashboard/admin/analytics', icon: BarChart3, label: 'Analytics', roles: ['admin'] },
  { href: '/dashboard/admin/compliance', icon: ShieldCheck, label: 'Compliance', roles: ['admin'] },
];

export function DashboardSidebar({ user, onLogout }: { user: User, onLogout: () => void }) {
  const pathname = usePathname();
  const role = user.role;

  const filteredNavItems = navItems.filter((item) => item.roles.includes(role));

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <Logo className="w-10 h-10" />
          <div className="flex flex-col">
            <h2 className="text-lg font-semibold">Apollo</h2>
            <p className="text-xs text-muted-foreground">Dialysis Manager</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="p-2">
        <SidebarMenu>
          {filteredNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <Link href={item.href} legacyBehavior passHref>
                <SidebarMenuButton
                  isActive={pathname === item.href || (item.href !== `/dashboard/${role}` && pathname.startsWith(item.href))}
                  tooltip={{ children: item.label }}
                >
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>

      <SidebarFooter className="p-2 mt-auto">
        <SidebarMenu>
             <SidebarMenuItem>
                 <SidebarMenuButton>
                    <Settings />
                    <span>Settings</span>
                </SidebarMenuButton>
             </SidebarMenuItem>
        </SidebarMenu>
        <Separator className="my-2" />
        <div className="flex items-center gap-3 p-2">
          <Avatar className="h-9 w-9">
            <AvatarImage src={user.profile.profileImageUrl} alt={`${user.profile.firstName}'s avatar`} />
            <AvatarFallback>{user.profile.firstName.charAt(0)}{user.profile.lastName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1 flex flex-col overflow-hidden">
            <p className="truncate font-medium">{user.profile.firstName} {user.profile.lastName}</p>
            <p className="truncate text-xs text-muted-foreground capitalize">{user.role}</p>
          </div>
           <SidebarMenuButton onClick={onLogout} variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                <LogOut className="w-4 h-4"/>
            </SidebarMenuButton>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
