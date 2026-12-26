import { cva, type VariantProps } from 'class-variance-authority';

const estiloLogo = cva('inline-flex items-center gap-[0.32em] font-titulo leading-none font-extrabold tracking-[-0.03em]', {
  variants: { tamanho: { pequeno: 'text-2xl', grande: 'text-3xl' } },
  defaultVariants: { tamanho: 'pequeno' },
});

/** A peça da direita acompanha a cor do texto, então o logo serve em fundo claro ou escuro. */
export function Logo({ tamanho, umaCor = false }: VariantProps<typeof estiloLogo> & { umaCor?: boolean }) {
  return (
    <span className={estiloLogo({ tamanho })}>
      <svg viewBox="0 0 100 64" aria-hidden className="h-[0.72em] w-auto">
        <path className={umaCor ? 'fill-current' : 'fill-marca'} d="M0 0H44V20L62 12V52L44 44V64H0Z" />
        <path className="fill-current" d="M48 0H100V64H48V50.5L66 58.5V5.5L48 13.5Z" />
      </svg>
      encaixe
    </span>
  );
}
