'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { toast } from 'sonner';
import type { Job } from '@/app/api';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const tone: Record<string, string> = {
  Offer: 'bg-emerald-500/15 text-emerald-300',
  Hired: 'bg-emerald-500/15 text-emerald-300',
  Interview: 'bg-violet-500/15 text-violet-300',
  Assessment: 'bg-violet-500/15 text-violet-300',
  Applied: 'bg-sky-500/15 text-sky-300',
  Responded: 'bg-sky-500/15 text-sky-300',
  Rejected: 'bg-rose-500/15 text-rose-300',
  Discarded: 'bg-white/10 text-white/50',
  SKIP: 'bg-white/10 text-white/50',
};

// tracker URL cells may be markdown links like [greenhouse](https://...)
const plainUrl = (u: string) => u.replace(/^\[[^\]]*\]\(([^)]+)\)$/, '$1');

export function Jobs({ refreshKey }: { refreshKey: number }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState<{ job: Job; md: string } | null>(null);

  const load = useCallback(async () => {
    const r = await window.api.jobs();
    setJobs(r.jobs);
    setStates(r.states);
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const shown = useMemo(
    () =>
      jobs
        .filter((j) => (filter === 'All' || j.status === filter) && `${j.company} ${j.role}`.toLowerCase().includes(q.toLowerCase()))
        .sort((a, b) => b.n - a.n),
    [jobs, q, filter],
  );

  async function change(j: Job, state: string) {
    const r = await window.api.setStatus(j.n, state);
    if (r.code === 0) {
      toast.success(`${j.company}: ${state}`);
    } else {
      toast.error(r.out.trim().split('\n').slice(-2).join(' ') || 'Status change failed');
    }
    await load();
  }

  async function view(j: Job) {
    const file = j.report.match(/\(([^)]+)\)/)?.[1] ?? '';
    setOpen({ job: j, md: file ? await window.api.report(file) : '' });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Input placeholder="Search company or role" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs border-white/10 bg-white/[0.04]" />
        {['All', ...states].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full border px-3 py-1 text-xs transition ${filter === s ? 'border-white/40 bg-white/10 text-white' : 'border-white/10 text-white/50 hover:text-white'}`}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur">
        <Table>
          <TableHeader>
            <TableRow className="border-white/10 hover:bg-transparent">
              <TableHead>#</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((j) => (
              <TableRow key={j.n} className="border-white/5">
                <TableCell className="text-white/40">{j.n}</TableCell>
                <TableCell className="cursor-pointer font-medium" onClick={() => view(j)}>
                  {j.company}
                </TableCell>
                <TableCell className="max-w-xs truncate text-white/70">{j.role}</TableCell>
                <TableCell>{j.score}</TableCell>
                <TableCell>
                  <select
                    value={j.status}
                    onChange={(e) => change(j, e.target.value)}
                    className={`rounded-full border-0 px-2 py-1 text-xs outline-none ${tone[j.status] ?? 'bg-white/10 text-white/80'}`}
                  >
                    {[...new Set([j.status, ...states])].map((s) => (
                      <option key={s} value={s} className="bg-neutral-900 text-white">
                        {s}
                      </option>
                    ))}
                  </select>
                </TableCell>
                <TableCell className="text-white/40">{j.date}</TableCell>
              </TableRow>
            ))}
            {shown.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-white/40">
                  No jobs yet. Add a link in Inbox.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[80vh] max-w-3xl overflow-y-auto border-white/10 bg-neutral-950">
          <DialogHeader>
            <DialogTitle>
              {open?.job.company}
              <Badge variant="outline" className="ml-2">
                {open?.job.status}
              </Badge>
            </DialogTitle>
          </DialogHeader>
          {open?.job.url && (
            <button className="w-fit text-xs text-violet-300 underline" onClick={() => window.api.openExternal(plainUrl(open.job.url))}>
              Open posting
            </button>
          )}
          <article className="max-w-none space-y-2 text-sm [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-semibold [&_li]:ml-4 [&_li]:list-disc">
            <ReactMarkdown>{open?.md || '_No report for this job._'}</ReactMarkdown>
          </article>
        </DialogContent>
      </Dialog>
    </div>
  );
}
