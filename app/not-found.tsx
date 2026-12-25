import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-site px-4 py-16 sm:px-8 sm:py-24">
      <p
        lang="ar"
        dir="rtl"
        aria-hidden="true"
        className="display select-none text-teal text-[clamp(6rem,30vw,20rem)] leading-none tracking-normal"
      >
        ٤٠٤
      </p>
      <p className="mt-4 text-[17px] font-semibold text-muted">404, page not found</p>
      <h1 className="display mt-3 max-w-[16ch] text-[clamp(2.4rem,7vw,4.5rem)] text-ink">
        This route never made it past review.
      </h1>
      <p className="mt-5 max-w-[52ch] text-[18px] leading-relaxed">
        The address is mistyped, or the page moved when I rebuilt the site. These ones exist:
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-teal">
          Home
        </Link>
        <Link href="/work/locate" className="btn btn-teal-outline">
          LOCATE
        </Link>
        <Link href="/lab" prefetch={false} className="btn btn-teal-outline">
          Motion Lab
        </Link>
      </div>
    </section>
  );
}
