
"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, University, LogOut, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetClose, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/authContext';
import { Skeleton } from '../ui/skeleton';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/news', label: 'News' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/courses', label: 'Courses' },
  { href: '/documents', label: 'Documents' },
  { href: '/contact', label: 'Contact' },
];

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const { user, profile, signOut, loading } = useAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const getInitials = () => {
    const fullName = (profile as any)?.full_name || (profile as any)?.fullName || '';
    if (fullName) {
      return fullName.charAt(0).toUpperCase();
    }
    if (user?.email) {
      return user.email.charAt(0).toUpperCase();
    }
    return "?";
  }

  const renderAuthSection = () => {
    if (loading) {
      return <Skeleton className="h-10 w-28 rounded-md" />;
    }

    if (user && profile) {
      const fullName = (profile as any)?.full_name || (profile as any)?.fullName || 'User';
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full">
              <Avatar className="h-10 w-10">
                <AvatarImage src={(user.user_metadata as any)?.avatar_url} alt={fullName} />
                <AvatarFallback>{getInitials()}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{fullName}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard"><LayoutDashboard className="mr-2 h-4 w-4" />Dashboard</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={signOut}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }

    return (
      <>
        <Button variant="ghost" asChild>
          <Link href="/login">Log In</Link>
        </Button>
        <Button asChild>
          <Link href="/signup">Sign Up</Link>
        </Button>
      </>
    );
  };
  
  const renderMobileAuthSection = () => {
     if (loading) {
        return <Skeleton className="h-10 w-full rounded-md" />;
     }
     
     if (user && profile) {
        const fullName = (profile as any)?.full_name || (profile as any)?.fullName || 'User';
        return (
             <div className="text-center">
                <p className="font-semibold">{fullName}</p>
                <p className="text-sm text-muted-foreground mb-2">{user.email}</p>
                <Button onClick={signOut} className="w-full">Sign Out</Button>
            </div>
        );
     }
     
     return (
        <div className="flex flex-col gap-2">
            <SheetClose asChild><Button variant="outline" asChild><Link href="/login">Log In</Link></Button></SheetClose>
            <SheetClose asChild><Button asChild><Link href="/signup">Sign Up</Link></Button></SheetClose>
        </div>
     );
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full border-b border-transparent transition-all duration-300',
        isScrolled ? 'border-border bg-background/80 shadow-md backdrop-blur-lg' : 'bg-background'
      )}
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <University className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold font-headline">IT Department</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'text-sm font-medium transition-colors hover:text-primary',
                pathname === link.href ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Auth Buttons */}
        <div className="hidden md:flex items-center gap-2">
          {renderAuthSection()}
        </div>


        {/* Mobile Nav */}
        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[250px] p-4 flex flex-col">
                <SheetHeader>
                   <SheetTitle className="sr-only">Main Menu</SheetTitle>
                  <div className="mb-8">
                    <SheetClose asChild>
                        <Link href="/" className="flex items-center gap-2">
                            <University className="h-6 w-6 text-primary" />
                            <span className="text-lg font-bold font-headline">IT Department</span>
                        </Link>
                    </SheetClose>
                  </div>
                </SheetHeader>
              <nav className="flex flex-col gap-4 flex-grow">
                {navLinks.map((link) => (
                  <SheetClose asChild key={link.href}>
                    <Link
                      href={link.href}
                      className={cn(
                        'text-lg font-medium transition-colors hover:text-primary',
                        pathname === link.href ? 'text-primary' : 'text-foreground'
                      )}
                    >
                      {link.label}
                    </Link>
                  </SheetClose>
                ))}
                 {user && profile && (
                    <SheetClose asChild>
                        <Link href={`/dashboard`} className={cn( 'text-lg font-medium transition-colors hover:text-primary', pathname.startsWith('/dashboard') ? 'text-primary' : 'text-foreground' )}>Dashboard</Link>
                    </SheetClose>
                )}
              </nav>
               <div className="mt-auto">
                {renderMobileAuthSection()}
               </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
