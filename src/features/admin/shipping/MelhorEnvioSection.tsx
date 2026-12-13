import { useState } from 'react';

interface MelhorEnvioSectionProps {
  readonly enabled: boolean;
  readonly configured: boolean;
  readonly onToggle: (enabled: boolean) => Promise<boolean>;
}

/** Controls live carrier quoting via Melhor Envio and shows whether credentials exist on the server. */
export function MelhorEnvioSection({ enabled, configured, onToggle }: MelhorEnvioSectionProps) {
  const [isSaving, setIsSaving] = useState(false);

  async function handleChange(nextEnabled: boolean) {
    if (isSaving) return;
    setIsSaving(true);
    await onToggle(nextEnabled);
    setIsSaving(false);
  }

  return (
    <section className="painel">
      <header className="painel-topo">
        <div>
          <h2>Cotação automática (Melhor Envio)</h2>
          <p className="ajuda">
            Calcula PAC, SEDEX e transportadoras na hora da compra. Se estiver desligada ou indisponível, a
            loja usa a tabela própria dos Correios abaixo.
          </p>
        </div>
        <span className={configured ? 'chip chip-entregue' : 'chip chip-cancelado'}>
          {configured ? 'Conectado' : 'Não conectado'}
        </span>
      </header>

      <label className="switch">
        <input
          type="checkbox"
          checked={enabled}
          disabled={isSaving}
          onChange={(event) => {
            void handleChange(event.target.checked);
          }}
        />
        <span className="switch-trilho"></span>
        <em>Usar cotação automática do Melhor Envio</em>
      </label>

      {enabled && !configured && (
        <p className="aviso aviso-pendente">
          O Melhor Envio está ligado, mas a conta ainda não foi conectada ao site. Peça a quem cuida do site
          para finalizar a conexão. Enquanto isso, a loja usa a tabela própria dos Correios.
        </p>
      )}
    </section>
  );
}
