import type { ReactNode } from 'react';
import { PageIntro } from '@/components/editorial/PageIntro';
import { Badge } from '@/components/ui/badge';
import { formatMoneyMinor } from '@/lib/utils/currency';

interface StatMetric {
  label: string;
  value: string | number;
  hint?: string;
}

function AdminMetricsRow({ metrics }: { metrics: readonly StatMetric[] }) {
  return (
    <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="rounded-2xl border border-paper-border bg-paper-elevated p-5 space-y-1"
        >
          <p className="font-mono text-[11px] uppercase tracking-wider text-stone-readable">
            {metric.label}
          </p>
          <p className="font-editorial text-2xl font-semibold text-ink">{metric.value}</p>
          {metric.hint ? <p className="text-xs text-stone-readable">{metric.hint}</p> : null}
        </div>
      ))}
    </div>
  );
}

export interface TableColumn<TRow> {
  key: string;
  header: string;
  render: (row: TRow) => ReactNode;
}

export interface AdminColumnBuilder<TRow> {
  text: (key: string, header: string, pick: (row: TRow) => string) => TableColumn<TRow>;
  mono: (key: string, header: string, pick: (row: TRow) => string | number) => TableColumn<TRow>;
  badge: (
    key: string,
    header: string,
    pick: (row: TRow) => string,
    variant?: 'default' | 'secondary' | 'outline',
  ) => TableColumn<TRow>;
  date: (key: string, header: string, pick: (row: TRow) => string) => TableColumn<TRow>;
  money: (
    key: string,
    header: string,
    pick: (row: TRow) => { minor: number; currency: string },
  ) => TableColumn<TRow>;
  custom: (key: string, header: string, render: (row: TRow) => ReactNode) => TableColumn<TRow>;
}

function createColumnBuilder<TRow>(): AdminColumnBuilder<TRow> {
  return {
    text: (key, header, pick) => ({
      key,
      header,
      render: (row) => <span className="font-medium">{pick(row)}</span>,
    }),
    mono: (key, header, pick) => ({
      key,
      header,
      render: (row) => <span className="font-mono text-xs">{pick(row)}</span>,
    }),
    badge: (key, header, pick, variant = 'default') => ({
      key,
      header,
      render: (row) => <Badge variant={variant}>{pick(row)}</Badge>,
    }),
    date: (key, header, pick) => ({
      key,
      header,
      render: (row) => (
        <span className="font-mono text-xs">{new Date(pick(row)).toLocaleDateString('en-IN')}</span>
      ),
    }),
    money: (key, header, pick) => ({
      key,
      header,
      render: (row) => {
        const { minor, currency } = pick(row);
        return <span className="font-mono">{formatMoneyMinor(minor, currency)}</span>;
      },
    }),
    custom: (key, header, render) => ({ key, header, render }),
  };
}

export function AdminSelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { id: string; name: string }[];
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="min-h-11 w-full rounded-xl border border-paper-border bg-paper px-3 text-sm"
    >
      {options.map((item) => (
        <option key={item.id} value={item.id}>
          {item.name}
        </option>
      ))}
    </select>
  );
}

export function AdminDataSection<TRow>({
  eyebrow,
  title,
  description,
  metrics,
  columns,
  rows,
  rowKey,
  emptyText = 'No records found yet.',
  footer,
}: {
  eyebrow: string;
  title: string;
  description: string;
  metrics?: readonly StatMetric[];
  columns:
    | readonly TableColumn<NoInfer<TRow>>[]
    | ((col: AdminColumnBuilder<NoInfer<TRow>>) => readonly TableColumn<NoInfer<TRow>>[]);
  rows: readonly TRow[];
  rowKey: (row: NoInfer<TRow>) => string;
  emptyText?: string;
  footer?: ReactNode;
}) {
  const resolvedColumns =
    typeof columns === 'function' ? columns(createColumnBuilder<NoInfer<TRow>>()) : columns;

  return (
    <div className="space-y-6">
      <PageIntro eyebrow={eyebrow} title={title} description={description} />
      {metrics ? <AdminMetricsRow metrics={metrics} /> : null}

      <div className="overflow-hidden rounded-2xl border border-paper-border bg-paper-elevated">
        {rows.length === 0 ? (
          <p className="p-6 text-sm text-stone-readable">{emptyText}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-paper-border bg-paper-muted/50 font-mono text-[11px] uppercase tracking-wider text-stone-readable">
                <tr>
                  {resolvedColumns.map((col) => (
                    <th key={col.key} className="px-4 py-3 font-medium">
                      {col.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-border">
                {rows.map((row) => (
                  <tr key={rowKey(row)} className="hover:bg-paper-muted/25">
                    {resolvedColumns.map((col) => (
                      <td key={col.key} className="px-4 py-3.5 align-top">
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {footer}
    </div>
  );
}
