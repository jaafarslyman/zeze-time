import { AlertCircle } from 'lucide-react';
import { Link } from 'wouter';

export default function NotFound() {
  return (
    <main className="flex min-h-[100dvh] items-center justify-center px-6">
      <div className="w-full max-w-sm rounded-[25px] border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-[hsl(var(--primary))]" />
        <h1 className="serif-display mt-3 text-2xl">Nothing pinned here</h1>
        <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
          This page does not exist. Let us take you back to your study corner.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-xl bg-[hsl(var(--primary))] px-5 py-2.5 text-sm font-extrabold text-[hsl(var(--primary-foreground))]"
        >
          Go home
        </Link>
      </div>
    </main>
  );
}
