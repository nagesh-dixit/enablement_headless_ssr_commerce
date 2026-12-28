import Link from "next/link";

const copy = {
  missing: {
    title: "Product not found",
    text: "This product doesn't exist or is no longer sold.",
  },
  failed: {
    title: "We couldn't load this product",
    text: "Something went wrong on our side. Reload the page to try again.",
  },
};

export default function ProductUnavailable({ reason }: { reason: keyof typeof copy }) {
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <h1 className="text-2xl font-bold text-gray-900">{copy[reason].title}</h1>
      <p className="mt-2 text-gray-600">{copy[reason].text}</p>
      <Link href="/" className="mt-6 inline-block text-blue-600 hover:underline">
        Back to the store
      </Link>
    </div>
  );
}
