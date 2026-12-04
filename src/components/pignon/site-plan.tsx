import type { SiteIdentity } from "@/lib/data";
import { cn } from "@/lib/utils";

/** A miniature of the page: the hero in its layout, then the sections in their order, in the colours of the shop. */
export function SitePlan({ identity, className }: { identity: SiteIdentity; className?: string }) {
  const color = (role: string) => identity.palette.colors.find((item) => item.role === role)?.hex ?? "#000000";
  const [fond, texte, accent, second] = [color("fond"), color("texte"), color("accent"), color("second")];
  const { layout } = identity.hero;
  // Where the headline block and the visual sit in the first screen.
  const hero =
    layout === "empile"
      ? { text: { x: 22, w: 76, center: true }, visual: { x: 14, y: 66, w: 92, h: 22 } }
      : layout === "droite"
        ? { text: { x: 66, w: 44, center: false }, visual: { x: 10, y: 30, w: 46, h: 52 } }
        : { text: { x: 10, w: 48, center: false }, visual: { x: 66, y: 30, w: 44, h: 52 } };
  const textTop = layout === "empile" ? 28 : 36;

  return (
    <svg viewBox="0 0 120 220" role="img" aria-label={`Plan de la page : ${identity.hero.label.toLowerCase()}`} className={cn("w-full max-w-[132px] rounded-lg ring-1 ring-trait-fort", className)}>
      <rect width="120" height="220" fill={fond} />
      <rect width="120" height="14" fill={texte} opacity="0.1" />
      <rect x="8" y="5" width="22" height="4" rx="1" fill={texte} />
      <rect x="92" y="4" width="20" height="6" rx="3" fill={accent} />

      <rect x={hero.visual.x} y={hero.visual.y} width={hero.visual.w} height={hero.visual.h} rx="3" fill={second} opacity="0.85" />
      <rect x={hero.text.x} y={textTop} width={hero.text.w} height="6" rx="1.5" fill={texte} />
      <rect x={hero.text.center ? hero.text.x + 10 : hero.text.x} y={textTop + 9} width={hero.text.w - (hero.text.center ? 20 : 8)} height="6" rx="1.5" fill={texte} />
      <rect x={hero.text.center ? 46 : hero.text.x} y={textTop + 21} width="28" height="8" rx="4" fill={accent} />

      {identity.order.map((id, index) => {
        const y = 100 + index * 26;
        return (
          <g key={id}>
            <rect x="0" y={y} width="120" height="26" fill={texte} opacity={index % 2 ? 0 : 0.07} />
            <rect x="10" y={y + 6} width={id === "avis" ? 16 : 34} height="4" rx="1" fill={id === "avis" ? accent : texte} />
            {id === "prestations" && [0, 1, 2].map((row) => <rect key={row} x="10" y={y + 13 + row * 3.5} width="100" height="1.4" fill={texte} opacity="0.45" />)}
            {id === "atouts" && [0, 1, 2].map((col) => <rect key={col} x={10 + col * 35} y={y + 13} width="30" height="8" rx="1.5" fill={texte} opacity="0.3" />)}
            {id === "a-propos" && <rect x="10" y={y + 13} width="62" height="8" rx="1.5" fill={texte} opacity="0.3" />}
            {id === "avis" && [0, 1, 2].map((col) => <rect key={col} x={10 + col * 35} y={y + 13} width="30" height="8" rx="1.5" fill={second} opacity="0.7" />)}
          </g>
        );
      })}
      <rect x="0" y="204" width="120" height="16" fill={texte} opacity="0.85" />
      <rect x="10" y="210" width="30" height="4" rx="1" fill={fond} />
    </svg>
  );
}
