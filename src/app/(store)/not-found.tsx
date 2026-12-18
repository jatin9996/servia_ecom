import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page py-24">
      <span className="font-mono text-mono-sm text-secondary">404</span>
      <h1 className="mt-3 font-headline text-headline-lg text-on-surface">
        That page is not on the shelf.
      </h1>
      <Link href="/shop" className="btn mt-8">
        Back to the range
      </Link>
    </div>
  );
}
