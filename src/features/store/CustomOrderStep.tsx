import { classNames } from '../../ui/classNames';
import { useReveal } from '../../ui/hooks/useReveal';

interface CustomOrderStepProps {
  readonly number: number;
  readonly title: string;
  readonly text: string;
}

export function CustomOrderStep({ number, title, text }: CustomOrderStepProps) {
  const reveal = useReveal<HTMLLIElement>();
  return (
    <li ref={reveal.ref} className={classNames(reveal.isRevealed && 'visivel')} data-revelar>
      <span className="mao passo-num">{number}</span>
      <h3>{title}</h3>
      <p>{text}</p>
    </li>
  );
}
