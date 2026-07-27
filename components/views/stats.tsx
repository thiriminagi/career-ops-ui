'use client';

import { useEffect, useState } from 'react';
import type { Job } from '@/app/api';
import { BorderBeam } from '@/components/ui/border-beam';
import { NumberTicker } from '@/components/ui/number-ticker';

export function Stats({ refreshKey }: { refreshKey: number }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [fu, setFu] = useState('');

  useEffect(() => {
    void window.api.jobs().then((r) => setJobs(r.jobs));
    void window.api.followUps().then(setFu);
  }, [refreshKey]);

  const count = (s: string[]) => jobs.filter((j) => s.includes(j.status)).length;
  const tiles: [string, number][] = [
    ['Tracked', jobs.length],
    ['Applied', count(['Applied'])],
    ['In process', count(['Responded', 'Assessment', 'Interview'])],
    ['Offers', count(['Offer', 'Hired'])],
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map(([label, n], i) => (
          <div key={label} className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="text-5xl font-semibold tracking-tight">
              <NumberTicker value={n} />
            </div>
            <div className="mt-1 text-sm text-white/50">{label}</div>
            {i === 3 && n > 0 && <BorderBeam size={120} duration={6} />}
          </div>
        ))}
      </div>
      <div>
        <h3 className="mb-2 text-sm font-medium text-white/70">Follow-ups</h3>
        <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs text-white/60">
          {fu || 'No follow-ups.'}
        </pre>
      </div>
    </div>
  );
}
