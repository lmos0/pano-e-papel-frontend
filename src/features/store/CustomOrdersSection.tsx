import { SectionHeader } from '../../ui/SectionHeader';
import { CustomOrderStep } from './CustomOrderStep';
import { InquiryForm } from './InquiryForm';

const STEPS = [
  { title: 'Conversa', text: 'Você conta o tema, a data e o que sonhou para a festa.' },
  { title: 'Rascunho', text: 'Desenhamos as peças e enviamos uma proposta com orçamento.' },
  { title: 'Mãos à obra', text: 'Recortes, costuras e acabamentos feitos um a um no ateliê.' },
  { title: 'Chegou!', text: 'Tudo embalado com carinho, pronto para enfeitar a mesa.' },
] as const;

interface CustomOrdersSectionProps {
  readonly onInquirySubmitted: () => void;
}

export function CustomOrdersSection({ onInquirySubmitted }: CustomOrdersSectionProps) {
  return (
    <section className="encomendas" id="encomendas">
      <div className="encomendas-in">
        <SectionHeader eyebrow="encomendas">Como nasce uma festa personalizada</SectionHeader>
        <ol className="passos">
          {STEPS.map((step, stepIndex) => (
            <CustomOrderStep key={step.title} number={stepIndex + 1} title={step.title} text={step.text} />
          ))}
        </ol>
        <InquiryForm onSubmitted={onInquirySubmitted} />
      </div>
    </section>
  );
}
