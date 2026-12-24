import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { isKey } from "@/lib/inquiry-key";

export const metadata = { title: "Unsubscribe · Velu", robots: { index: false } };

// Opening this page changes nothing: the button does, so that mail scanners
// that visit links cannot unsubscribe anyone.
export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string; done?: string }>;
}) {
  const { t, done } = await searchParams;

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="container-page pb-24 pt-16 lg:pt-24">
          <div className="card max-w-xl p-8">
            <p className="eyebrow">Morning emails</p>
            {done ? (
              <>
                <h1 className="display mt-5 text-4xl">You&rsquo;re unsubscribed.</h1>
                <p className="mt-5 text-lg text-[color:var(--muted)]">You won&rsquo;t get any more morning emails.</p>
              </>
            ) : isKey(t) ? (
              <form method="post" action={`/api/unsubscribe?t=${t}`}>
                <h1 className="display mt-5 text-4xl">Stop the morning emails?</h1>
                <button type="submit" className="btn btn-primary mt-8">Unsubscribe</button>
              </form>
            ) : (
              <>
                <h1 className="display mt-5 text-4xl">That link doesn&rsquo;t work.</h1>
                <p className="mt-5 text-lg text-[color:var(--muted)]">
                  Open the unsubscribe link in the latest email we sent you, or reply to it and we&rsquo;ll remove you.
                </p>
              </>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
