const HIGHLIGHTS = [
  { icon: '✂', title: 'Feito à mão', text: 'recortado, dobrado e costurado no ateliê' },
  { icon: '✎', title: 'Personalizado', text: 'nome, idade, tema e cores da sua festa' },
  { icon: '✉', title: 'Envio para todo o Brasil', text: 'embalado com papel de seda e carinho' },
] as const;

export function Highlights() {
  return (
    <section className="selos" aria-label="Diferenciais">
      {HIGHLIGHTS.map((highlight) => (
        <div key={highlight.title} className="selo">
          <span className="selo-ico">{highlight.icon}</span>
          <p>
            <strong>{highlight.title}</strong>
            {highlight.text}
          </p>
        </div>
      ))}
    </section>
  );
}
