"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="max-w-7xl mx-auto py-16 text-center space-y-4">
      <h1 className="text-2xl font-semibold text-gray-900">Something went wrong</h1>
      <p className="text-gray-600">We could not load this page.</p>
      <button type="button" onClick={reset} className="rounded-md bg-blue-600 px-4 py-2 text-white cursor-pointer">
        Try again
      </button>
      <p>
        <Link href="/" className="text-blue-600 hover:underline">
          Back to the home page
        </Link>
      </p>
    </div>
  );
}
