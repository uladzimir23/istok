import type { CSSProperties, HTMLAttributes } from 'react';
import logoMark from './logo-mark.svg';

export interface LogoProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  size?: number | string;
  /** Icon color. Default: currentColor. */
  color?: string;
}

export function Logo({
  size = 24,
  color = 'currentColor',
  style,
  ...rest
}: LogoProps) {
  const maskUrl = `url(${logoMark})`;
  const merged: CSSProperties = {
    display: 'inline-block',
    width: size,
    height: size,
    verticalAlign: 'middle',
    background: color,
    WebkitMaskImage: maskUrl,
    maskImage: maskUrl,
    WebkitMaskSize: 'contain',
    maskSize: 'contain',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center',
    maskPosition: 'center',
    ...style,
  };
  return <span aria-hidden="true" {...rest} style={merged} />;
}
