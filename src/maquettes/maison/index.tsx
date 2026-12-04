import { DemoForm, note, Ordered, telHref } from "../shared";
import type { MaquetteProps } from "../types";
import { Emblem } from "./emblems";
import { MAISON_FONTS } from "./fonts";
import { navLinks, VOCAB } from "./vocab";

const wrap = "mx-auto w-full max-w-[1120px] px-5 sm:px-8";
const serif = "font-[family-name:var(--font-m-display)]";
const field = "mt-1.5 block w-full rounded-md border border-[var(--m-encre)]/30 bg-[var(--m-papier)] px-3 py-2.5";

/** A small painted flourish between two thin rules, like on old shopfront glass. */
function Ornament({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`flex items-center justify-center gap-3 text-[var(--m-accent)] ${className}`}>
      <i className="h-px w-14 bg-current opacity-50" />
      <svg viewBox="0 0 24 12" className="h-3 w-6" fill="currentColor">
        <path d="M12 0l3 6-3 6-3-6Zm-9 4 2 2-2 2-2-2Zm18 0 2 2-2 2-2-2Z" />
      </svg>
      <i className="h-px w-14 bg-current opacity-50" />
    </span>
  );
}

/** The first screen, in the three layouts a shop can be dealt. */
const HERO = {
  gauche: { grid: "lg:grid-cols-[1.1fr_0.9fr]", text: "", figure: "max-w-[400px]" },
  droite: { grid: "lg:grid-cols-[0.9fr_1.1fr]", text: "lg:order-last", figure: "max-w-[400px]" },
  empile: { grid: "text-center", text: "[&>div]:justify-center [&>p]:mx-auto", figure: "order-first max-w-[230px]" },
} as const;

/** Maison: a shopfront repainted every spring. Linen, fir green, butter yellow, morello red. */
export default function Maison({ business, content, identity }: MaquetteProps) {
  const vocab = VOCAB[business.sector];
  const tel = telHref(content.phone);
  const year = business.registeredAt.slice(0, 4);
  const font = MAISON_FONTS[identity.fonts.index] ?? MAISON_FONTS[0];
  const hero = HERO[identity.hero.layout];

  return (
    <div
      style={identity.palette.vars as React.CSSProperties}
      className={`${font.display.variable} ${font.text.variable} min-h-screen bg-[var(--m-fond)] font-[family-name:var(--font-m-text)] text-[1.0625rem] leading-relaxed text-[var(--m-encre)] [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-[color:var(--m-accent)] [&_[id]]:scroll-mt-24`}
    >
      <p className="bg-[var(--m-encre)] px-4 py-2 text-center text-sm text-[var(--m-fond)]">
        {content.address}
        <span className="mx-2 text-[var(--m-accent2)]">✦</span>
        <a href={tel} className="font-bold underline decoration-[color:var(--m-accent2)] underline-offset-4">
          {content.phone}
        </a>
      </p>

      <header className={`${wrap} pt-9 text-center`}>
        <Emblem sector={business.sector} className="mx-auto size-16 text-[var(--m-accent)]" />
        <a href="#haut" className={`${serif} mt-2 block text-[clamp(1.9rem,5vw,3rem)] leading-tight font-semibold italic`}>
          {content.businessName}
        </a>
        <p className="mt-1 text-sm tracking-[0.18em] text-[var(--m-encre-doux)] uppercase">
          {identity.hero.line}
        </p>
        <nav aria-label="Sections" className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-2 border-y border-[var(--m-encre)]/25 py-3">
          {navLinks(vocab, identity.order).map((link) => (
            <a key={link.href} href={link.href} className="font-bold hover:text-[var(--m-accent)]">
              {link.label}
            </a>
          ))}
        </nav>
      </header>

      <main id="haut">
        <section className={`${wrap} grid items-center gap-12 py-14 lg:py-20 ${hero.grid}`}>
          <div className={hero.text}>
            <h1 className={`${serif} text-[clamp(2.5rem,6vw,4.4rem)] leading-[1.04] font-semibold tracking-[-0.01em]`}>{content.tagline}</h1>
            <p className="mt-6 max-w-[48ch] text-lg text-[var(--m-encre-doux)]">{content.intro}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a href="#infos" className="inline-flex h-14 items-center rounded-full bg-[var(--m-accent)] px-8 text-lg font-bold text-[var(--m-papier)] hover:bg-[var(--m-accent-fonce)]">
                {content.cta.primary}
              </a>
              <a href={tel} className="text-lg font-bold underline decoration-[color:var(--m-accent2)] decoration-[3px] underline-offset-[6px]">
                {content.cta.secondary}
              </a>
            </div>
          </div>

          {/* The shop window: an arch waiting for the owner's own photo. */}
          <figure className={`mx-auto w-full ${hero.figure}`}>
            <div className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-t-full border-2 border-[var(--m-encre)] bg-[var(--m-accent2)]">
              <div className="absolute inset-3 rounded-t-full border border-[var(--m-encre)]/45" />
              <Emblem sector={business.sector} className="size-[62%] text-[var(--m-encre)]" strokeWidth={1.3} />
              <div className="absolute inset-x-0 bottom-0 h-[13%] border-t-2 border-[var(--m-encre)] bg-[var(--m-encre)] bg-[repeating-linear-gradient(90deg,var(--m-fond)_0_22px,var(--m-accent)_22px_44px)]" />
            </div>
            <figcaption className={`${serif} mt-3 text-center text-[var(--m-encre-doux)] italic`}>{vocab.photo}</figcaption>
          </figure>
        </section>

        <ul className={`${wrap} grid gap-6 border-y border-[var(--m-encre)]/25 py-8 text-center sm:grid-cols-3`}>
          {content.facts.map((fact) => (
            <li key={fact.label}>
              <span className={`${serif} block text-5xl font-semibold text-[var(--m-accent)]`}>{fact.value}</span>
              <span className="mt-1 block text-[var(--m-encre-doux)]">{fact.label}</span>
            </li>
          ))}
        </ul>

        <Ordered
          order={identity.order}
          blocks={{
            prestations: (
              <section id="carte" className={`${wrap} py-16 lg:py-24`}>
          <Ornament />
          <h2 className={`${serif} mt-4 text-center text-[clamp(2.2rem,5vw,3.4rem)] font-semibold italic`}>{vocab.services}</h2>
          <ul className="mt-10 grid gap-x-16 gap-y-8 md:grid-cols-2">
            {content.services.map((service) => (
              <li key={service.name}>
                <div className="flex items-baseline gap-3">
                  <h3 className={`${serif} text-[1.45rem] font-semibold`}>{service.name}</h3>
                  {/* Dotted leader, as on a menu card */}
                  <span aria-hidden="true" className="min-w-6 flex-1 translate-y-[-5px] border-b-2 border-dotted border-[var(--m-encre)]/45" />
                  {service.price && <p className="shrink-0 text-right font-bold text-[var(--m-accent)]">{service.price}</p>}
                </div>
                <p className="mt-1 text-[var(--m-encre-doux)] italic">{service.description}</p>
              </li>
            ))}
          </ul>
        </section>
            ),
            "a-propos": (
              <section id="maison" className="bg-[var(--m-encre)] py-16 text-[var(--m-fond)] lg:py-24">
          <div className={`${wrap} grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center`}>
            <div>
              <h2 className={`${serif} text-[clamp(2.2rem,5vw,3.4rem)] leading-tight font-semibold`}>{content.about.title}</h2>
              {content.about.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-5 max-w-[56ch] text-lg text-[var(--m-clair-doux)]">
                  {paragraph}
                </p>
              ))}
            </div>
            {/* An enamel plaque, like the ones screwed next to shop doors. */}
            <p className="mx-auto w-full max-w-[280px] rounded-[2rem] border-[3px] border-[var(--m-accent2)] p-2 text-center">
              <span className="block rounded-[1.5rem] border border-[var(--m-accent2)]/60 px-6 py-8">
                <span className="block text-sm tracking-[0.2em] uppercase">Maison fondée en</span>
                <span className={`${serif} block text-7xl font-semibold text-[var(--m-accent2)]`}>{year}</span>
                <span className={`${serif} block italic`}>à {content.city}</span>
              </span>
            </p>
          </div>
          <ul className={`${wrap} mt-14 grid gap-10 border-t border-[var(--m-fond)]/25 pt-12 md:grid-cols-3`}>
            {content.strengths.map((strength) => (
              <li key={strength.title}>
                <h3 className={`${serif} text-2xl font-semibold text-[var(--m-accent2)] italic`}>{strength.title}</h3>
                <p className="mt-2 text-[var(--m-clair-doux)]">{strength.text}</p>
              </li>
            ))}
          </ul>
        </section>
            ),
            avis: (
              <section id="avis" className={`${wrap} py-16 text-center lg:py-24`}>
          <Ornament />
          <p className={`${serif} mt-5 text-[clamp(4rem,11vw,7rem)] leading-none font-semibold text-[var(--m-accent)]`}>{note(content.reviewSummary.rating)}</p>
          <p className="mt-2 text-[var(--m-encre-doux)]">sur 5, d&apos;après {content.reviewSummary.count} avis clients</p>
          <h2 className="mt-10 text-sm tracking-[0.18em] uppercase">Exemples d&apos;avis</h2>
          <ul className="mt-5 grid gap-6 text-left md:grid-cols-3">
            {content.sampleReviews.map((review) => (
              <li key={review.author} className="rounded-2xl bg-[var(--m-papier)] p-7 shadow-[0_1px_0_rgb(0_0_0/0.12)]">
                <span aria-hidden="true" className={`${serif} block h-8 text-6xl leading-none text-[var(--m-accent2)]`}>“</span>
                <p className={`${serif} text-xl italic`}>{review.text}</p>
                <p className="mt-4 font-bold text-[var(--m-encre-doux)]">{review.author}</p>
              </li>
            ))}
          </ul>
        </section>
            ),
          }}
        />

        <section id="infos" className={`${wrap} grid gap-10 pb-20 lg:grid-cols-2`}>
          {/* The slate by the door */}
          <div className="rounded-3xl border-[6px] border-[#B08A52] bg-[var(--m-ardoise)] p-7 text-[var(--m-fond)] sm:p-9">
            <h2 className={`${serif} text-4xl font-semibold italic`}>Horaires</h2>
            <table className="mt-5 w-full">
              <caption className="sr-only">Horaires d&apos;ouverture</caption>
              <tbody>
                {content.hours.map((day) => (
                  <tr key={day.day} className="border-b border-dashed border-[var(--m-fond)]/25">
                    <th scope="row" className="py-2.5 text-left font-bold">{day.day}</th>
                    <td className={`py-2.5 text-right ${day.hours === "Fermé" ? "text-[var(--m-fond)]/70 italic" : ""}`}>{day.hours}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-6 text-[var(--m-clair-doux)]">{content.address}</p>
          </div>
          <div>
            <h2 className={`${serif} text-4xl font-semibold italic`}>{content.cta.primary}</h2>
            <p className="mt-3 text-[var(--m-encre-doux)]">
              Le plus simple reste de passer nous voir, ou d&apos;appeler le{" "}
              <a href={tel} className="font-bold text-[var(--m-accent)] underline underline-offset-4">
                {content.phone}
              </a>
              .
            </p>
            <DemoForm
              className="mt-6 flex flex-col gap-4 [&_span]:font-bold"
              fieldClassName={field}
              buttonClassName="mt-1 h-13 rounded-full border-2 border-dashed border-[var(--m-encre)]/40 py-3 font-bold text-[var(--m-encre-doux)]"
            />
          </div>
        </section>
      </main>

      <footer className="border-t-[10px] border-[var(--m-accent)] bg-[var(--m-encre)] py-9 text-center text-[var(--m-clair-doux)]">
        <p className={`${serif} text-2xl font-semibold text-[var(--m-fond)] italic`}>{content.businessName}</p>
        <p className="mt-1.5">{content.address}</p>
      </footer>
    </div>
  );
}
