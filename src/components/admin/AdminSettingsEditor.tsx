'use client';

import { useState, type SyntheticEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';

export function AdminPolicyEditor({
  policies,
}: {
  policies: { slug: string; title: string; content_markdown: string; version: string }[];
}) {
  const [selectedSlug, setSelectedSlug] = useState(policies[0]?.slug ?? 'privacy');
  const current = policies.find((p) => p.slug === selectedSlug) ?? policies[0];
  const [title, setTitle] = useState(current?.title ?? '');
  const [version, setVersion] = useState(current?.version ?? '1.0');
  const [content, setContent] = useState(current?.content_markdown ?? '');
  const [saving, setSaving] = useState(false);

  function selectPolicy(slug: string) {
    setSelectedSlug(slug);
    const found = policies.find((p) => p.slug === slug);
    if (found) {
      setTitle(found.title);
      setVersion(found.version);
      setContent(found.content_markdown);
    }
  }

  async function handleSave(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/policies', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: selectedSlug,
          title,
          contentMarkdown: content,
          version,
          isPublished: true,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(json.error ?? 'Failed to save policy.');
        return;
      }
      toast.success(`Saved ${title} v${version}.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="space-y-4 rounded-2xl border border-paper-border bg-paper-elevated p-6"
    >
      <div className="flex flex-wrap gap-2">
        {policies.map((p) => (
          <Button
            key={p.slug}
            type="button"
            size="sm"
            variant={selectedSlug === p.slug ? 'default' : 'outline'}
            onClick={() => selectPolicy(p.slug)}
          >
            {p.slug}
          </Button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          className="sm:col-span-2"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <Input value={version} onChange={(e) => setVersion(e.target.value)} required />
      </div>
      <Textarea
        className="min-h-64 font-mono text-xs"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        required
      />
      <Button type="submit" disabled={saving}>
        {saving ? 'Saving Policy...' : 'Publish Updated Policy'}
      </Button>
    </form>
  );
}

export function AdminSettingJsonEditor({
  settingKey,
  label,
  initialValue,
  isPublic = true,
}: {
  settingKey: string;
  label: string;
  initialValue: Record<string, unknown>;
  isPublic?: boolean;
}) {
  const [rawJson, setRawJson] = useState(JSON.stringify(initialValue, null, 2));
  const [saving, setSaving] = useState(false);

  async function handleSave(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawJson) as Record<string, unknown>;
    } catch {
      toast.error('Invalid JSON format.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: settingKey, value: parsed, isPublic }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(json.error ?? 'Failed to save setting.');
        return;
      }
      toast.success(`Updated setting “${settingKey}”.`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="space-y-3 rounded-2xl border border-paper-border bg-paper-elevated p-6"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-editorial text-lg font-semibold">{label}</h3>
        <span className="font-mono text-xs text-stone-readable">{settingKey}</span>
      </div>
      <Textarea
        className="min-h-36 font-mono text-xs"
        value={rawJson}
        onChange={(e) => setRawJson(e.target.value)}
      />
      <Button type="submit" size="sm" disabled={saving}>
        {saving ? 'Saving...' : 'Save Configuration'}
      </Button>
    </form>
  );
}
