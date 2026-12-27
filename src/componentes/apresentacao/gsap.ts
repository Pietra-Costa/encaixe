import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Quem pede menos movimento vê a página inteira parada, já no estado final. */
export const COM_MOVIMENTO = '(prefers-reduced-motion: no-preference)';
export { gsap, ScrollTrigger, useGSAP };
