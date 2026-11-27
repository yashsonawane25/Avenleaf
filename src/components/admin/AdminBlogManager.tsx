'use client';

import { useState, type SyntheticEvent } from 'react';
import { toast } from 'sonner';
import { SafeMarkdown } from '@/components/editorial/SafeMarkdown';
import { AdminSelectField } from '@/components/admin/AdminTableCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';

interface AdminPostRow {
  id: string;
  slug: string;
  title: string;
  status: 'draft' | 'published' | 'scheduled' | 'archived';
  reading_time_minutes: number;
}

export function AdminBlogManager({
  initialPosts,
  categories,
}: {
  initialPosts: AdminPostRow[];
  categories: { id: string; name: string }[];
}) {
  const [posts, setPosts] = useState(initialPosts);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [markdown, setMarkdown] = useState('## Essay Heading\n\nWrite calm editorial prose here.');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [busy, setBusy] = useState(false);

  async function handleCreate(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/admin/blog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          slug,
          excerpt,
          contentMarkdown: markdown,
          categoryId: categoryId || null,
          status: 'published',
        }),
      });
      const json = (await res.json()) as { data?: AdminPostRow; error?: string };
      if (!res.ok || !json.data) {
        toast.error(json.error ?? 'Could not publish post.');
        return;
      }
      const createdPost = json.data;
      setPosts((prev) => [
        {
          ...createdPost,
          reading_time_minutes: Math.max(1, Math.ceil(markdown.split(/\s+/).length / 220)),
        },
        ...prev,
      ]);
      setTitle('');
      setSlug('');
      setExcerpt('');
      toast.success('Journal essay published.');
    } finally {
      setBusy(false);
    }
  }

  async function toggleStatus(post: AdminPostRow) {
    const nextStatus = post.status === 'published' ? 'draft' : 'published';
    const res = await fetch('/api/admin/blog', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: post.id, status: nextStatus }),
    });
    if (res.ok) {
      setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, status: nextStatus } : p)));
      toast.success(`Essay marked ${nextStatus}.`);
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-2xl border border-paper-border bg-paper-elevated p-6"
        >
          <h2 className="font-editorial text-xl font-semibold">Compose Essay</h2>
          <Input
            placeholder="Headline"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Input
            placeholder="essay-slug"
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
          />
          <AdminSelectField
            label="Blog category"
            value={categoryId}
            onChange={setCategoryId}
            options={categories}
          />
          <Input
            placeholder="Short excerpt (10+ characters)"
            required
            minLength={10}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
          />
          <Textarea
            className="min-h-48 font-mono text-xs"
            value={markdown}
            onChange={(e) => setMarkdown(e.target.value)}
          />
          <Button type="submit" disabled={busy}>
            {busy ? 'Publishing...' : 'Publish Essay'}
          </Button>
        </form>

        <div className="rounded-2xl border border-paper-border bg-paper-elevated p-6 space-y-3">
          <p className="font-mono text-xs uppercase tracking-wider text-forest">
            Sanitized Live Preview
          </p>
          <SafeMarkdown markdown={markdown} />
        </div>
      </div>

      <div className="divide-y divide-paper-border rounded-2xl border border-paper-border bg-paper-elevated">
        {posts.map((post) => (
          <div key={post.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-editorial text-lg font-semibold">{post.title}</h3>
                <Badge variant={post.status === 'published' ? 'default' : 'secondary'}>
                  {post.status}
                </Badge>
              </div>
              <p className="font-mono text-xs text-stone-readable">
                /blog/{post.slug} · {post.reading_time_minutes} min
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void toggleStatus(post)}
            >
              {post.status === 'published' ? 'Unpublish' : 'Publish'}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
