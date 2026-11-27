'use client';

import { useState, type SyntheticEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';

export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setSentMessage(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        toast.error(data.error ?? 'Could not submit inquiry.');
        return;
      }
      const note = data.message ?? 'Message received by support.';
      setSentMessage(note);
      toast.success(note);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      toast.error('Network error while sending message.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-3xl border border-paper-border bg-paper-elevated p-6 sm:p-8"
    >
      {sentMessage ? (
        <div
          role="status"
          className="rounded-xl border border-forest/25 bg-sage/60 px-4 py-3 text-sm text-forest"
        >
          {sentMessage}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="contact-name" className="text-xs font-medium text-ink">
            Full Name
          </label>
          <Input
            id="contact-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="contact-email" className="text-xs font-medium text-ink">
            Email Address
          </label>
          <Input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-subject" className="text-xs font-medium text-ink">
          Subject
        </label>
        <Input
          id="contact-subject"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Order support, licensing, or editorial feedback"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="contact-message" className="text-xs font-medium text-ink">
          Message
        </label>
        <Textarea
          id="contact-message"
          required
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can our team help?"
        />
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? 'Sending...' : 'Send Inquiry'}
      </Button>
    </form>
  );
}
