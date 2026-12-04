import Image, { type StaticImageData } from "next/image";
import type { SiteIdentity } from "@/lib/data";
import { cn } from "@/lib/utils";

/** The objects the film puts on stage. Plain pictures of the mockups: they move far more smoothly than live pages. */

interface BrowserShotProps {
  address: string;
  /** What sits in the page area: one or several stacked screenshots */
  children: React.ReactNode;
  className?: string;
}

/** A browser window showing a mockup. */
export function BrowserShot({ address, children, className }: BrowserShotProps) {
  return (
    <div className={cn("overflow-hidden rounded-xl bg-nuit-950 shadow-halo", className)}>
      <div className="flex h-8 items-center gap-3 px-3">
        <span aria-hidden="true" className="flex gap-1.5">
          <i className="size-2 rounded-full bg-nuit-600" />
          <i className="size-2 rounded-full bg-nuit-600" />
          <i className="size-2 rounded-full bg-nuit-600" />
        </span>
        <span className="cote min-w-0 flex-1 truncate rounded-md bg-nuit-700 px-3 py-0.5 text-center text-2xs text-brume">{address}</span>
        <span aria-hidden="true" className="w-9" />
      </div>
      <div className="relative aspect-[16/10] overflow-hidden bg-nuit-700">{children}</div>
    </div>
  );
}

/** A phone showing the mobile mockup. */
export function PhoneShot({ image, alt, className }: { image: StaticImageData; alt: string; className?: string }) {
  return (
    <div className={cn("rounded-[1.9rem] bg-craie p-1.5 shadow-halo", className)}>
      <div className="relative aspect-[390/800] overflow-hidden rounded-[1.5rem] bg-nuit-700">
        <Image src={image} alt={alt} sizes="240px" className="absolute inset-x-0 top-0 h-auto w-full" />
        <span aria-hidden="true" className="absolute top-1.5 left-1/2 h-3.5 w-14 -translate-x-1/2 rounded-full bg-craie" />
      </div>
    </div>
  );
}

/** The top of a prompt, as the subscriber reads it in the application: the identity dealt to this shop. */
export function PromptCard({ identity, lines, className }: { identity: SiteIdentity; lines: string[]; className?: string }) {
  return (
    <div className={cn("rounded-2xl bg-nuit-800 p-5 shadow-halo", className)}>
      <p className="cote text-2xs text-pave">Prompt 2 sur 5, l&apos;identité visuelle</p>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
        {identity.palette.colors.map((color) => (
          <li key={color.role} className="flex items-center gap-2">
            <span aria-hidden="true" className="size-6 rounded-md ring-1 ring-trait-fort ring-inset" style={{ background: color.hex }} />
            <span className="leading-tight">
              <span className="block text-ui font-medium">{color.name}</span>
              <span className="cote block text-2xs text-pave">{color.hex}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-col gap-1.5 border-t border-trait pt-3.5 font-mono text-2xs leading-relaxed text-brume">
        {lines.map((line, index) => (
          // Under the stage of a phone there is room for the first lines only.
          <p key={line} className={cn(line.startsWith("## ") && "pt-1 font-medium text-craie", index > 3 && "max-lg:hidden")}>
            {line.replace(/^## /, "")}
          </p>
        ))}
      </div>
    </div>
  );
}
