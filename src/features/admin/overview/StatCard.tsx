import { classNames } from '../../../ui/classNames';

interface StatCardProps {
  readonly label: string;
  readonly value: string | number;
  readonly hint: string;
  readonly href: string;
  readonly isHighlighted?: boolean;
}

export function StatCard({ label, value, hint, href, isHighlighted = false }: StatCardProps) {
  return (
    <a className={classNames('stat', isHighlighted && 'stat-destaque')} href={href}>
      <span className="stat-rot">{label}</span>
      <strong className="stat-valor">{value}</strong>
      <span className="stat-dica">{hint}</span>
    </a>
  );
}
