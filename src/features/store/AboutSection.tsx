import { classNames } from '../../ui/classNames';
import { useReveal } from '../../ui/hooks/useReveal';
import { Illustration } from '../../ui/illustrations/Illustration';

const MATERIALS = ['papel', 'algodão', 'arame', 'metal', 'madeira'] as const;

export function AboutSection() {
  const photosReveal = useReveal<HTMLDivElement>();
  const textReveal = useReveal<HTMLDivElement>();
  return (
    <section className="secao sobre" id="sobre">
      <div
        ref={photosReveal.ref}
        className={classNames('sobre-fotos', photosReveal.isRevealed && 'visivel')}
        data-revelar
      >
        <figure className="polaroid polaroid-tras" data-ilu="fadas" style={{ '--tom': '#F2ECEA' }}>
          <Illustration name="fadas" />
          <figcaption className="mao">fadinhas</figcaption>
        </figure>
        <figure className="polaroid polaroid-frente" data-ilu="medalha" style={{ '--tom': '#EFECEA' }}>
          <Illustration name="medalha" />
          <figcaption className="mao">metal repuxado</figcaption>
        </figure>
      </div>
      <div
        ref={textReveal.ref}
        className={classNames('sobre-texto', textReveal.isRevealed && 'visivel')}
        data-revelar
      >
        <p className="mao sobretitulo">sobre o ateliê</p>
        <h2>Uma mesa cheia de retalhos, papéis e ideias</h2>
        <p>
          O Pano e Papel nasceu do gosto por transformar materiais simples em lembranças que ficam. Cada peça
          começa num rascunho, passa pela tesoura, pela agulha ou pelo alicate, e termina embrulhada para a
          sua festa.
        </p>
        <p>Acreditamos em festas mais pessoais, com menos plástico e mais detalhes feitos com o coração.</p>
        <ul className="materiais" aria-label="Materiais">
          {MATERIALS.map((material) => (
            <li key={material}>{material}</li>
          ))}
        </ul>
        <p className="mao assinatura">com carinho, ateliê Pano e Papel ✿</p>
      </div>
    </section>
  );
}
