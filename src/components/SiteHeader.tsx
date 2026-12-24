import Link from "next/link";
import { SITE } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/95 backdrop-blur-none">
      <div className="container-page flex h-20 items-center justify-between">
        <Link href="/" aria-label={`${SITE.name} home`} className="flex items-center">
          {/* The logo sits on an ink tile so the lime mark keeps its contrast. */}
          <span className="inline-flex items-center rounded-2xl border-2 border-ink bg-ink px-4 py-2 shadow-[4px_4px_0_0_var(--color-lime)]">
            <img src="/velu-logo.svg" alt="Velu" className="h-7 w-auto" />
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-[0.95rem] md:flex" aria-label="Main">
          <Link href="/#about" className="nav-link">About</Link>
          <Link href="/#founders" className="nav-link">Founders</Link>
          <Link href="/#course" className="nav-link">The course</Link>
        </nav>

        <Link href="/enroll" className="btn btn-primary !px-5 !py-3 text-[0.95rem]">
          Enroll now
        </Link>
      </div>
    </header>
  );
}
