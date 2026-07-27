'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function Inbox({ onChange }: { onChange: () => void }) {
  const [items, setItems] = useState<string[]>([]);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState('');

  const load = () => window.api.inbox().then(setItems);

  useEffect(() => {
    void load();
  }, []);

  async function add() {
    try {
      await window.api.addToInbox(url.trim());
      setUrl('');
      await load();
      onChange();
    } catch {
      toast.error('Paste a full http(s) link');
    }
  }

  async function scan() {
    setBusy(true);
    const r = await window.api.scan();
    setLog(r.out.slice(-1500));
    setBusy(false);
    await load();
    if (r.code === 0) {
      toast.success('Scan finished');
    } else {
      toast.error('Scan failed');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <Input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Paste a job link"
          className="border-white/10 bg-white/[0.04]"
        />
        <Button onClick={add}>Add</Button>
        <Button variant="outline" onClick={scan} disabled={busy}>
          {busy ? 'Scanning...' : 'Scan portals'}
        </Button>
      </div>
      <ul className="divide-y divide-white/5 rounded-2xl border border-white/10 bg-white/[0.03]">
        {items.map((u) => (
          <li key={u} className="truncate px-4 py-3 text-sm text-white/80">
            {u}
          </li>
        ))}
        {items.length === 0 && <li className="px-4 py-8 text-center text-sm text-white/40">Inbox is empty.</li>}
      </ul>
      {log && <pre className="max-h-60 overflow-auto rounded-xl border border-white/10 bg-black/40 p-3 text-xs text-white/60">{log}</pre>}
    </div>
  );
}
