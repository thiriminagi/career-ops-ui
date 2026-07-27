'use client';

import { useState } from 'react';
import type { ProfilesState } from '@/app/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function Profiles({ state, onChange, first }: { state: ProfilesState; onChange: () => void; first?: boolean }) {
  const [name, setName] = useState('');

  async function create(importExisting: boolean) {
    if (!name.trim()) return;
    await window.api.createProfile(name.trim(), importExisting);
    setName('');
    onChange();
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      {first && <h2 className="text-3xl font-semibold tracking-tight">Create your first profile</h2>}
      <div className="space-y-2">
        {state.profiles.map((p) => (
          <div key={p.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
            <span>
              {p.name}
              {state.active === p.id && <span className="ml-2 text-xs text-emerald-300">active</span>}
            </span>
            <span className="flex gap-2">
              {state.active !== p.id && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await window.api.setProfile(p.id);
                    onChange();
                  }}
                >
                  Use
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                className="text-rose-300"
                onClick={async () => {
                  if (confirm(`Delete profile "${p.name}" and its data?`)) {
                    await window.api.deleteProfile(p.id);
                    onChange();
                  }
                }}
              >
                Delete
              </Button>
            </span>
          </div>
        ))}
      </div>
      <div className="space-y-2">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Profile name" className="border-white/10 bg-white/[0.04]" />
        <div className="flex gap-2">
          <Button onClick={() => create(false)}>Start fresh</Button>
          <Button variant="outline" onClick={() => create(true)}>
            Copy my existing career-ops data
          </Button>
        </div>
        <p className="text-xs text-white/40">Copying never changes your original files. Career-ops folder: {state.codeRoot}</p>
      </div>
    </div>
  );
}
