import Link from "next/link";
export default function NotFound() { return <div className="stack"><h1>We can&apos;t find that page</h1><p>The clinic may have been removed, or the address is wrong.</p><div><Link className="btn" href="/">Search clinics</Link></div></div>; }
