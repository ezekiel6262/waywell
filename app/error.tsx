"use client";
export default function ErrorPage() { return <div className="stack" role="alert"><h1>Something went wrong</h1><p>It&apos;s our fault, not yours. Please try again in a moment.</p><div><button className="btn" onClick={() => location.reload()}>Try again</button></div></div>; }
