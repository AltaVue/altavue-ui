// @comet/ui/theme — the dashboard pieces (AO-2331, v0.7.0).
//
// Presentation only. Nothing here fetches data, reads a permission or knows what
// a number means: the page passes in what it already shows today. The look is in
// dashboard-styles.ts (plain CSS, rendered by PlatformTopBar), so none of this
// depends on the app's Tailwind build.
//
// Pieces:
//   DashboardShell    the dark glass page: background, drifting glow, centred frame
//   DashboardHeader   page title, one line under it, buttons on the right
//   MetricGrid        the row of metric cards (4 across; 3 or 5 with cols)
//   MetricCard        icon chip, big number, label, accent line, plus optional parts
//   DashboardSplit    a row of panels (ratio 2-1, 1-2, 1-1, 7-5, or three equal)
//   DashboardPanel    a glass panel with a title and an optional link
//   DashboardList / DashboardRow   rows inside a panel (a row can be a link)
//   BarRow            a labelled bar (status breakdown)
//   Sparkline         a small trend line
//   DashboardNotice   a notice bar (error or information)
//   DashboardEmpty    the "nothing here yet" message inside a panel
import * as React from 'react'

export type DashboardTone = 'dark' | 'light' | 'auto'
export type DashboardAccent = 'blue' | 'warning' | 'gold' | 'tint' | 'success' | 'danger'

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

// ── Page ────────────────────────────────────────────────────────────────────

export interface DashboardShellProps extends React.HTMLAttributes<HTMLDivElement> {
  /** "dark" (the look today), "light", or "auto" (follows the Appearance setting once AO-800 ships). */
  tone?: DashboardTone
}

export function DashboardShell({ tone = 'dark', className, children, ...rest }: DashboardShellProps) {
  return (
    <div {...rest} className={cx('av-dash', className)} data-tone={tone}>
      <div className="av-dash-glow" aria-hidden="true">
        <div className="av-dash-drift" />
      </div>
      <div className="av-dash-inner">{children}</div>
    </div>
  )
}

export function DashboardHeader({
  title,
  subtitle,
  actions,
}: {
  title: React.ReactNode
  subtitle?: React.ReactNode
  /** Buttons or chips shown on the right. */
  actions?: React.ReactNode
}) {
  return (
    <div className="av-dash-header">
      <div>
        <h1 className="av-dash-title">{title}</h1>
        {subtitle ? <p className="av-dash-subtitle">{subtitle}</p> : null}
      </div>
      {actions ? <div className="av-dash-actions">{actions}</div> : null}
    </div>
  )
}

// ── Metric cards ────────────────────────────────────────────────────────────

export function MetricGrid({ cols = 4, children }: { cols?: 3 | 4 | 5; children: React.ReactNode }) {
  return (
    <div className="av-dash-metrics" data-cols={cols}>
      {children}
    </div>
  )
}

/** A small trend line. Draws nothing for fewer than two points. */
export function Sparkline({ values }: { values: number[] }) {
  if (!values || values.length < 2) return null
  const w = 96
  const h = 28
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const step = w / (values.length - 1)
  const pts = values.map((v, i) => `${(i * step).toFixed(1)},${(h - 3 - ((v - min) / span) * (h - 6)).toFixed(1)}`)
  return (
    <svg className="av-dash-spark" viewBox={`0 0 ${w} ${h}`} role="presentation" aria-hidden="true">
      <polyline points={pts.join(' ')} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export interface MetricCardProps {
  label: React.ReactNode
  /** The number or text exactly as the page shows it today. Money is never abbreviated; long values just get smaller. */
  value?: React.ReactNode
  /** Small text after the value, for example "pts". */
  unit?: string
  /** A line under the label, for example "2 not assessed". */
  subtitle?: React.ReactNode
  /** A line for a data-quality or warning note. */
  note?: React.ReactNode
  /** Tooltip or help control shown after the label. Stays clickable on a clickable card. */
  help?: React.ReactNode
  icon: React.ReactNode
  accent?: DashboardAccent
  /** Colours the number itself (for example open risks above zero). */
  valueTone?: 'warning' | 'success' | 'danger'
  /** Makes the whole card a link. Pass LinkComponent for client-side navigation (for example next/link). */
  href?: string
  LinkComponent?: React.ElementType
  /** Makes the whole card a button (for example to open a drill-down panel). */
  onOpen?: () => void
  /** Small hint at the top right of a clickable card, for example "View". */
  openLabel?: string
  /** Accessible name for a clickable card. */
  ariaLabel?: string
  loading?: boolean
  /** The read failed: shows a dash and this text, never a zero. */
  failed?: boolean
  failedText?: string
  /** A thin bar under the label, 0 to 100. */
  progress?: number
  /** A trend line next to the chip. */
  sparkline?: number[]
}

function valueSize(value: React.ReactNode): 'md' | 'sm' | undefined {
  if (typeof value !== 'string' && typeof value !== 'number') return undefined
  const n = String(value).length
  if (n > 11) return 'sm'
  if (n > 8) return 'md'
  return undefined
}

export function MetricCard({
  label,
  value,
  unit,
  subtitle,
  note,
  help,
  icon,
  accent = 'blue',
  valueTone,
  href,
  LinkComponent,
  onOpen,
  openLabel,
  ariaLabel,
  loading,
  failed,
  failedText,
  progress,
  sparkline,
}: MetricCardProps) {
  const clickable = !loading && !failed && (!!href || !!onOpen)
  const Link = (LinkComponent ?? 'a') as React.ElementType
  const name = ariaLabel ?? (typeof label === 'string' ? label : undefined)
  return (
    <div className="av-dash-card av-dash-glass" data-accent={accent}>
      {clickable && href ? <Link href={href} className="av-dash-cover" aria-label={name} /> : null}
      {clickable && !href && onOpen ? <button type="button" className="av-dash-cover" onClick={onOpen} aria-label={name} /> : null}
      <div className="av-dash-card-body">
        <div className="av-dash-card-top">
          <div className="av-dash-chip">{icon}</div>
          <div className="av-dash-side">
            {loading ? (
              <span className="av-dash-skel" />
            ) : failed ? (
              <span className="av-dash-value av-dash-value-dash">—</span>
            ) : (
              <span className="av-dash-value" data-size={valueSize(value)} data-tone={valueTone}>
                {value}
                {unit ? <span className="av-dash-unit">{unit}</span> : null}
              </span>
            )}
            {!loading && !failed && sparkline ? <Sparkline values={sparkline} /> : null}
            {clickable && openLabel ? <span className="av-dash-open">{openLabel} ›</span> : null}
          </div>
        </div>
        <p className="av-dash-label">
          {label}
          {help ? <span className="av-dash-help">{help}</span> : null}
        </p>
        {failed && failedText ? <p className="av-dash-note">{failedText}</p> : null}
        {!failed && subtitle ? <p className="av-dash-note">{subtitle}</p> : null}
        {!failed && note ? <p className="av-dash-note" data-tone="warning">{note}</p> : null}
        {typeof progress === 'number' && !failed ? (
          <div className="av-dash-progress" role="presentation">
            <span style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} />
          </div>
        ) : (
          <div className="av-dash-bar-accent" />
        )}
      </div>
    </div>
  )
}

// ── Panels ──────────────────────────────────────────────────────────────────

export function DashboardSplit({
  ratio,
  children,
}: {
  /** "2-1" first panel twice as wide, "1-2" last panel twice as wide, "1-1" two equal, "7-5" seven to five. Leave out for three equal panels. */
  ratio?: '2-1' | '1-2' | '1-1' | '7-5'
  children: React.ReactNode
}) {
  return (
    <div className="av-dash-split" data-split={ratio}>
      {children}
    </div>
  )
}

export function DashboardPanel({
  title,
  action,
  flush,
  className,
  children,
}: {
  title?: React.ReactNode
  /** Usually a link such as "View all →". */
  action?: React.ReactNode
  /** No padding inside the body: for lists that run edge to edge. */
  flush?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <section className={cx('av-dash-panel av-dash-glass', className)}>
      {title || action ? (
        <div className="av-dash-panel-head">
          {title ? <h2 className="av-dash-panel-title">{title}</h2> : <span />}
          {action}
        </div>
      ) : null}
      <div className="av-dash-panel-body" data-flush={flush ? 'true' : undefined}>
        {children}
      </div>
    </section>
  )
}

export function DashboardList({ children }: { children: React.ReactNode }) {
  return <ul className="av-dash-list">{children}</ul>
}

/** One row. Give it href (and LinkComponent) or onClick to make the whole row clickable. */
export function DashboardRow({
  title,
  subtitle,
  end,
  href,
  LinkComponent,
  onClick,
}: {
  title: React.ReactNode
  subtitle?: React.ReactNode
  /** What sits on the right: a status pill, a progress bar. */
  end?: React.ReactNode
  href?: string
  LinkComponent?: React.ElementType
  onClick?: () => void
}) {
  const inner = (
    <>
      <div className="av-dash-row-main">
        <p className="av-dash-row-title">{title}</p>
        {subtitle ? <p className="av-dash-row-sub">{subtitle}</p> : null}
      </div>
      {end ? <div className="av-dash-row-end">{end}</div> : null}
    </>
  )
  if (href) {
    const Link = (LinkComponent ?? 'a') as React.ElementType
    return (
      <li>
        <Link href={href} className="av-dash-row">{inner}</Link>
      </li>
    )
  }
  if (onClick) {
    return (
      <li>
        <button type="button" className="av-dash-row" style={{ width: '100%', textAlign: 'left', background: 'none', border: 0, font: 'inherit', cursor: 'pointer' }} onClick={onClick}>
          {inner}
        </button>
      </li>
    )
  }
  return (
    <li>
      <div className="av-dash-row">{inner}</div>
    </li>
  )
}

export function BarRow({
  label,
  count,
  total,
  color = 'blue',
}: {
  label: React.ReactNode
  count: number
  total: number
  color?: DashboardAccent
}) {
  const pct = total > 0 ? Math.max(0, Math.min(100, (count / total) * 100)) : 0
  return (
    <div className="av-dash-barrow" data-color={color}>
      <div className="av-dash-barrow-head">
        <span>{label}</span>
        <span>{count}</span>
      </div>
      <div className="av-dash-barrow-track">
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function DashboardNotice({
  tone = 'danger',
  icon,
  children,
}: {
  tone?: 'danger' | 'warning'
  /** An icon element, for example a lucide AlertTriangle. */
  icon?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div role="alert" className="av-dash-notice av-dash-glass" data-tone={tone}>
      {icon}
      <span>{children}</span>
    </div>
  )
}

export function DashboardEmpty({ children }: { children: React.ReactNode }) {
  return <div className="av-dash-empty">{children}</div>
}
