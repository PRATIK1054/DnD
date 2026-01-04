'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useParams } from 'next/navigation';
import { type Locale } from '@/lib/i18n';

export function LoginForm() {
  const params = useParams();
  const locale = params.locale as Locale || 'en';

  return (
    <form className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" placeholder="patient@example.com" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" type="password" required />
      </div>
      <Button type="submit" className="w-full font-bold" size="lg" asChild>
        <Link href={`/${locale}/dashboard`}>Login</Link>
      </Button>
    </form>
  );
}