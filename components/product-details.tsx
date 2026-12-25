"use client";

import { Product } from "@coveo/headless-react/ssr-commerce";
import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "./cart/add-to-cart-button";

// ec_category is a list of cumulative paths, e.g. ["A", "A|B", "A|B|C"]: the deepest path holds the full trail.
function categoryTrail(category: unknown): string[] {
  const list = Array.isArray(category) ? category.map(String) : typeof category === "string" ? [category] : [];
  const deepest = list.reduce((best, c) => (c.split("|").length > best.split("|").length ? c : best), "");
  return deepest
    .split("|")
    .map((c) => c.trim())
    .filter(Boolean);
}

export default function ProductDetails({ product }: { product: Product }) {
  const promo = product.ec_promo_price;
  const onSale = typeof promo === "number" && typeof product.ec_price === "number" && promo < product.ec_price;
  const image = product.ec_images?.[0];
  const trail = categoryTrail(product.ec_category);

  return (
    <div className="container mx-auto px-4 py-8">
      <nav aria-label="Breadcrumb" className="text-sm text-gray-600 mb-6">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="text-blue-600 hover:underline">
              Home
            </Link>
          </li>
          {trail.map((crumb, i) => (
            <li key={`${crumb}-${i}`} className="flex items-center gap-2">
              <span aria-hidden>/</span>
              <span>{crumb}</span>
            </li>
          ))}
        </ol>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-gray-50 rounded-lg p-4 flex justify-center">
          {image ? (
            <Image
              src={image}
              alt={product.ec_name ?? "Product image"}
              width={600}
              height={600}
              priority
              className="object-contain w-full max-h-[32rem]"
            />
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">No image</div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-bold">{product.ec_name}</h1>
          {product.ec_brand && <p className="text-gray-600">Brand: {product.ec_brand}</p>}

          <div className="flex items-baseline gap-3">
            {onSale ? (
              <>
                <span className="text-3xl font-bold text-red-700">${promo}</span>
                <span className="text-lg text-gray-500 line-through">${product.ec_price}</span>
              </>
            ) : (
              <span className="text-3xl font-bold text-blue-900">${product.ec_price}</span>
            )}
          </div>

          {product.ec_description && <p className="text-gray-700 whitespace-pre-line">{product.ec_description}</p>}

          <div>
            <AddToCartButton product={product} size="large" />
          </div>
        </div>
      </div>
    </div>
  );
}
