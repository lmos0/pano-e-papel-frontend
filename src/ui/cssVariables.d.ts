import 'react';

// Custom properties read by the Etiqueta stylesheets.
declare module 'react' {
  interface CSSProperties {
    '--tom'?: string;
    '--x'?: string;
    '--y'?: string;
    '--r'?: string;
    '--d'?: string;
  }
}
