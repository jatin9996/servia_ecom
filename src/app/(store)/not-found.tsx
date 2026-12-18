import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page py-24">
      <span className="font-mono text-mono-sm text-secondary">404</span>
      <h1 className="mt-3 font-headline text-headline-lg text-on-surface">
        Looks like you&apos;ve taken a wrong turn.
      </h1>
      <p className="mt-3 max-w-md font-body text-body-md text-on-surface-variant">
        The page you&apos;re looking for may have moved or no longer exists.
      </p>
      <Link href="/" className="btn mt-8">
        Back to home
      </Link>
    </div>
  );
}
