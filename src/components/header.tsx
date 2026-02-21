'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { CineLatinoLogo } from '@/components/icons';
import { SearchBar } from '@/components/search-bar';
import { cn } from '@/lib/utils';
import { AuthNav } from '@/components/auth-nav';

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);


  return (
    <header className={cn(
        "sticky top-0 z-50 w-full border-b transition-colors duration-300",
        isScrolled ? "border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60" : "bg-transparent border-transparent"
    )}>
      <div className="container flex h-14 max-w-screen-2xl items-center">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <CineLatinoLogo className="h-6 w-6" />
            <span className="font-bold sm:inline-block font-headline">
              CineLatino
            </span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-4">
            <div className="w-full flex-1 md:w-auto md:flex-none">
              <SearchBar />
            </div>
            <AuthNav />
        </div>
      </div>
    </header>
  );
}
