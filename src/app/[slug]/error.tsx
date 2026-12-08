"use client";

export default function EditorialError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <main><h1>Content is unavailable</h1><p>Please try again later.</p><button onClick={retry}>Try again</button></main>;
}
