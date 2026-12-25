import Link from "next/link";
import { MainNav } from "@/components/MainNav";
import { MobileMenu } from "@/components/MobileMenu";
import { SITE } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/95 backdrop-blur-none">
      <div className="container-page flex h-14 items-center justify-between gap-3 md:h-20">
        <Link href="/" aria-label={`${SITE.name} home`} className="flex items-center py-2 md:py-1">
          <img src="/velu-logo-ink.svg" alt="Velu" className="h-7 w-auto md:h-9" />
        </Link>

        {/* On a phone the button and hamburger sit together; from md up the tabs take the middle. */}
        <div className="flex items-center gap-3 md:contents">
          <MainNav />
          <Link href="/inquiry" className="btn btn-primary btn-header">
            Start here
          </Link>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
