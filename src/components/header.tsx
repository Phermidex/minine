'use client';

import Link from 'next/link';
import { AppLogo } from '@/components/icons';
import { SearchBar } from '@/components/search-bar';
import { cn } from '@/lib/utils';
import { AuthNav } from '@/components/auth-nav';

export function Header() {
  return (
    <header className={cn(
        "sticky top-0 z-50 w-full border-b bg-background"
    )}>
      <div className="container flex h-16 max-w-screen-2xl items-center px-4">
        <div className="mr-4 flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <AppLogo className="h-8 w-8" />
            <span className="font-bold sm:inline-block text-lg font-headline">
              Mi Cine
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
