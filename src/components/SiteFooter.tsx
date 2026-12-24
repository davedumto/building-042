import Link from "next/link";
import { COURSE, SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-ink bg-ink text-ink-inv">
      <div className="container-page flex flex-col gap-8 py-10 md:flex-row md:gap-10 md:py-14 md:items-end md:justify-between">
        <div>
          <img src="/velu-logo.svg" alt="Velu" className="h-10 w-auto" />
          <p className="mt-5 max-w-sm text-[color:var(--muted-inv)]">{SITE.tagline}</p>
        </div>

        <div className="flex flex-col gap-6 text-[0.95rem] md:gap-3">
          <Link href="/about" className="nav-link w-fit">About Velu</Link>
          <Link href="/#services" className="nav-link w-fit">Our services</Link>
          <Link href="/enroll" className="nav-link w-fit">Enrol in {COURSE.title}</Link>
          {SITE.contactLink && (
            <a href={SITE.contactLink} className="nav-link w-fit">
              Talk to us
            </a>
          )}
          {COURSE.whatsapp && (
            <a href={COURSE.whatsapp} target="_blank" rel="noopener noreferrer" className="nav-link w-fit">
              Join our WhatsApp community
            </a>
          )}
        </div>
      </div>
      <div className="container-page border-t border-ink-inv/15 py-6 font-mono text-xs uppercase tracking-[0.12em] text-[color:var(--muted-inv)]">
        © {new Date().getFullYear()} {SITE.name}. All rights reserved.
      </div>
    </footer>
  );
}
