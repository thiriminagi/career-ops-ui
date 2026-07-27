'use client';

import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

const PLACEHOLDER = '# Your Name\nemail, phone, linkedin.com/in/you\n\n## Experience\n### Company, Role\n2024 to now\n- What you did, with numbers and links';

export function Resume() {
  const [text, setText] = useState('');
  const [saved, setSaved] = useState('');

  useEffect(() => {
    void window.api.readCv().then((t) => {
      setText(t);
      setSaved(t);
    });
  }, []);

  async function save() {
    await window.api.writeCv(text);
    setSaved(text);
    toast.success('Master resume saved as cv.md');
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-white/50">Write everything you have done, exactly as you want it said. Add links. It is saved word for word as the cv.md career-ops uses.</p>
      <div className="grid gap-4 lg:grid-cols-2">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={PLACEHOLDER}
          className="min-h-[60vh] border-white/10 bg-white/[0.04] font-mono text-sm"
        />
        <article className="min-h-[60vh] max-w-none space-y-2 overflow-y-auto rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm [&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:font-medium [&_li]:ml-4 [&_li]:list-disc">
          <ReactMarkdown>{text || '_Preview appears here._'}</ReactMarkdown>
        </article>
      </div>
      <Button onClick={save} disabled={text === saved}>
        Save master resume
      </Button>
    </div>
  );
}
