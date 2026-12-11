import type { ComponentPropsWithRef } from 'react';

type LogoProps = ComponentPropsWithRef<'a'>;

export function Logo({ className, ...anchorProps }: LogoProps) {
  return (
    <a {...anchorProps} className={className === undefined ? 'logo' : `logo ${className}`}>
      <span className="logo-tag" aria-hidden="true"></span>
      <span className="logo-txt">
        pano<span className="logo-e">e</span>papel
      </span>
    </a>
  );
}
