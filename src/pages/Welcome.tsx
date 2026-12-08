import { PEOPLE, type Person } from '@/lib/person';

/** The first thing that opens while the app loads: the artwork, full bleed on its own paper colour. */
export function SplashScreen({ leaving }: { leaving: boolean }) {
  return (
    <div className={`splash ${leaving ? 'splash--leaving' : ''}`} aria-hidden="true">
      <div className="relative w-[min(80vw,360px)]">
        <img src="/alar-frame.jpg" alt="" className="splash-art w-full" draggable={false} />
        <div className="pointer-events-none absolute inset-x-0 top-[24%] flex flex-col items-center px-[16%] text-center">
          <span className="gold-script serif-display text-[clamp(30px,10vw,52px)] italic leading-[0.95]">
            Jaafar
          </span>
          <span className="-mt-1 gold-script serif-display text-[clamp(32px,10.5vw,54px)] italic leading-[0.95]">
            Alaa
          </span>
        </div>
        <p className="hand absolute inset-x-0 bottom-[15%] text-center text-[clamp(15px,4.4vw,21px)] text-[#8a6b32]">
          I will always choose you
        </p>
      </div>
      <p className="absolute inset-x-0 bottom-[8%] text-center text-[11px] font-bold uppercase tracking-[0.5em] text-[#9a7c46]">
        Alar
      </p>
    </div>
  );
}

export function Welcome({ onPick }: { onPick: (person: Person) => void }) {
  return (
    <main
      className="flex min-h-[100dvh] flex-col items-center justify-center px-6 py-10 text-center"
      data-testid="page-welcome"
    >
      <p className="serif-display text-[clamp(32px,9vw,44px)] leading-none tracking-tight">Alar</p>
      <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.32em] text-[hsl(var(--muted-foreground))]">
        a little corner for two
      </p>

      <h1 className="serif-display mt-12 text-[clamp(30px,8.5vw,40px)]" data-testid="text-welcome-question">
        Are you?
      </h1>

      <div className="mt-8 flex w-full max-w-sm items-stretch justify-center gap-3">
        <button
          type="button"
          onClick={() => onPick('alaa')}
          className="group flex flex-1 flex-col items-center gap-1.5 rounded-full border border-[hsl(var(--primary))]/25 bg-[hsl(var(--card))] px-3 py-4 shadow-[0_12px_30px_rgba(150,100,40,.16)] transition active:scale-[.97]"
          data-testid="button-pick-alaa"
        >
          <span className="text-2xl">{PEOPLE.alaa.emoji}</span>
          <span className="serif-display text-xl text-[hsl(var(--primary))]">{PEOPLE.alaa.name}</span>
          <span className="text-[10px] uppercase tracking-[0.18em] text-[hsl(var(--muted-foreground))]">
            {PEOPLE.alaa.tagline}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onPick('jaafar')}
          className="group flex flex-1 flex-col items-center gap-1.5 rounded-full border border-[hsl(var(--primary))]/25 bg-[hsl(var(--card))] px-3 py-4 shadow-[0_12px_30px_rgba(150,100,40,.16)] transition active:scale-[.97]"
          data-testid="button-pick-jaafar"
        >
          <span className="text-2xl">{PEOPLE.jaafar.emoji}</span>
          <span className="serif-display text-xl text-[hsl(var(--primary))]">{PEOPLE.jaafar.name}</span>
          <span className="text-[10px] uppercase tracking-[0.18em] text-[hsl(var(--muted-foreground))]">
            {PEOPLE.jaafar.tagline}
          </span>
        </button>
      </div>

      <p className="mt-10 max-w-xs text-xs leading-6 text-[hsl(var(--muted-foreground))]">
        Pick your side once. This phone will remember you, so you land straight in your own space next time.
      </p>
    </main>
  );
}
