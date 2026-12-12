import type { CSSProperties } from 'react';
import { BookOpenCheck, Bug, FlaskConical, Gavel, HeartHandshake, LockKeyhole, Percent, Scale, ScanSearch, ShieldCheck, Sigma, Sunset, TestTube, Workflow, type LucideIcon } from 'lucide-react';

const ICONS: Record<string, LucideIcon> = { BookOpenCheck, Bug, FlaskConical, Gavel, HeartHandshake, LockKeyhole, Percent, Scale, ScanSearch, ShieldCheck, Sigma, Sunset, TestTube, Workflow };

export function TopicIcon({ name, className, style }: { name: string; className?: string; style?: CSSProperties }) {
  const I = ICONS[name] ?? BookOpenCheck;
  return <I className={className} style={style} aria-hidden />;
}
