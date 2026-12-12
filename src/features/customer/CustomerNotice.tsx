import type { ReactNode } from 'react';

interface CustomerNoticeProps {
  /** Handwritten label on the note, such as "atenção". */
  readonly label: string;
  readonly children: ReactNode;
  /** "alert" for failures the customer must notice; "status" for news; none for static text. */
  readonly role?: 'alert' | 'status';
}

/** A note taped to the page, like the store's "recado do ateliê". */
export function CustomerNotice({ label, children, role }: CustomerNoticeProps) {
  return (
    <div className="loja-aviso cliente-aviso" role={role}>
      <p className="loja-aviso-rotulo">{label}</p>
      {children}
    </div>
  );
}
