'use client';

import { BarChart3, FileText, Inbox as InboxIcon, Briefcase, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Toaster } from 'sonner';
import type { ProfilesState } from './api';
import { Intro } from '@/components/intro';
import { Inbox } from '@/components/views/inbox';
import { Jobs } from '@/components/views/jobs';
import { Profiles } from '@/components/views/profiles';
import { Resume } from '@/components/views/resume';
import { Stats } from '@/components/views/stats';
import { CommandDialog, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Particles } from '@/components/ui/particles';

const TABS = [
  { id: 'jobs', label: 'Jobs', icon: Briefcase },
  { id: 'resume', label: 'Master resume', icon: FileText },
  { id: 'inbox', label: 'Inbox', icon: InboxIcon },
  { id: 'stats', label: 'Stats', icon: BarChart3 },
  { id: 'profiles', label: 'Profiles', icon: Users },
] as const;

type Tab = (typeof TABS)[number]['id'];

export default function Home() {
  const [intro, setIntro] = useState(true);
  const [state, setState] = useState<ProfilesState | null>(null);
  const [tab, setTab] = useState<Tab>('jobs');
  const [palette, setPalette] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const loadProfiles = useCallback(async () => {
    setState(await window.api.profiles());
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    void loadProfiles();
  }, [loadProfiles]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPalette((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (intro) return <Intro onDone={() => setIntro(false)} />;
  if (!state) return null;

  const needsProfile = state.profiles.length === 0 || !state.active;
  const active = state.profiles.find((p) => p.id === state.active);

  return (
    <div className="relative flex h-screen overflow-hidden">
      <Particles className="pointer-events-none absolute inset-0" quantity={60} color="#8b7cf6" staticity={60} />
      <Toaster theme="dark" />
      <nav className="relative z-10 flex w-56 flex-col gap-1 border-r border-white/10 bg-black/40 p-4 backdrop-blur-xl">
        <div className="mb-6 px-2 font-mono text-sm text-white/80">&gt; career-ops</div>
        {!needsProfile &&
          TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${tab === id ? 'bg-white/10 text-white' : 'text-white/50 hover:bg-white/5 hover:text-white'}`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        <div className="mt-auto space-y-2 px-2 text-xs text-white/40">
          {active && <div className="truncate">Profile: {active.name}</div>}
          <button onClick={() => setPalette(true)} className="flex items-center gap-1">
            <kbd className="rounded border border-white/15 px-1.5 py-0.5 font-mono">Ctrl K</kbd> jump to
          </button>
        </div>
      </nav>
      <main className="relative z-10 flex-1 overflow-y-auto p-8">
        {needsProfile ? (
          <Profiles state={state} onChange={loadProfiles} first />
        ) : (
          <>
            <h1 className="mb-6 text-2xl font-semibold tracking-tight">{TABS.find((t) => t.id === tab)?.label}</h1>
            {tab === 'jobs' && <Jobs refreshKey={refreshKey} />}
            {tab === 'resume' && <Resume key={state.active} />}
            {tab === 'inbox' && <Inbox key={state.active} onChange={() => setRefreshKey((k) => k + 1)} />}
            {tab === 'stats' && <Stats refreshKey={refreshKey} />}
            {tab === 'profiles' && <Profiles state={state} onChange={loadProfiles} />}
          </>
        )}
      </main>
      <CommandDialog open={palette} onOpenChange={setPalette}>
        <CommandInput placeholder="Go to..." />
        <CommandList>
          <CommandEmpty>No match.</CommandEmpty>
          {!needsProfile &&
            TABS.map((t) => (
              <CommandItem
                key={t.id}
                onSelect={() => {
                  setTab(t.id);
                  setPalette(false);
                }}
              >
                {t.label}
              </CommandItem>
            ))}
        </CommandList>
      </CommandDialog>
    </div>
  );
}
