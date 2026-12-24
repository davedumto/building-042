import Link from "next/link";
import { COURSE, SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-ink bg-ink text-ink-inv">
      <div className="container-page flex flex-col gap-10 py-14 md:flex-row md:items-end md:justify-between">
        <div>
          <img src="/velu-logo.svg" alt="Velu" className="h-10 w-auto" />
          <p className="mt-5 max-w-sm text-[color:var(--muted-inv)]">
            {SITE.tagline} Built in {SITE.location}.
          </p>
        </div>

        <div className="flex flex-col gap-3 text-[0.95rem]">
          <Link href="/enroll" className="nav-link w-fit">Enroll in {COURSE.title}</Link>
          {COURSE.whatsapp && (
            <a href={COURSE.whatsapp} target="_blank" rel="noopener noreferrer" className="nav-link w-fit">
              Join our WhatsApp community
            </a>
          )}
        </div>
      </div>
      <div className="container-page border-t border-ink-inv/15 py-6 font-mono text-xs uppercase tracking-[0.12em] text-[color:var(--muted-inv)]">
        © 2026 {SITE.name}. All rights reserved.
      </div>
    </footer>
  );
}
