import type { ComponentPropsWithoutRef } from 'react';
import styles from './Slider.module.scss';

type SliderProps = Omit<ComponentPropsWithoutRef<'input'>, 'type'>;

// brand-lab .slider — native range с кастомным thumb.
export function Slider({ className = '', ...rest }: SliderProps) {
  return <input type="range" className={`${styles.slider} ${className}`} {...rest} />;
}
