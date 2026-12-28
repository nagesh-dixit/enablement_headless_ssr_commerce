"use client";

import AddToCartButton from "@/components/cart/add-to-cart-button";
import ProductView from "@/components/product-view";
import { defaultContext } from "@/lib/commerce-engine-config";
import { getCategoryTrail, getCurrentPrice, getProductId, isOnSale } from "@/lib/product";
import { Product } from "@coveo/headless-react/ssr-commerce";
import Image from "next/image";
import Link from "next/link";

const formatPrice = (amount: number) =>
  new Intl.NumberFormat(`${defaultContext.language}-${defaultContext.country}`, {
    style: "currency",
    currency: defaultContext.currency,
  }).format(amount);

// Must be rendered inside a StandaloneProvider: it needs the cart and the product-view event, but no result list.
export default function ProductDetails({ product }: { product: Product }) {
  const name = product.ec_name ?? "Unnamed product";
  const image = product.ec_images?.[0];
  const price = getCurrentPrice(product);

  return (
    <article className="mx-auto max-w-6xl">
      <ProductView productId={getProductId(product)} name={name} price={price} />

      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-gray-600">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="text-blue-600 hover:underline">
              Home
            </Link>
          </li>
          {getCategoryTrail(product.ec_category).map((level, index) => (
            <li key={`${index}-${level}`} className="flex items-center gap-2">
              <span aria-hidden="true">/</span>
              {level}
            </li>
          ))}
        </ol>
      </nav>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="relative aspect-square rounded-lg border border-gray-200 bg-gray-50">
          {image ? (
            <Image
              src={image}
              alt={name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-contain p-6"
            />
          ) : (
            <p className="flex h-full items-center justify-center text-gray-500">No image available</p>
          )}
        </div>

        <div className="flex flex-col gap-4">
          {product.ec_brand && <p className="text-sm font-medium text-gray-600">{product.ec_brand}</p>}
          <h1 className="text-3xl font-bold text-gray-900">{name}</h1>
          <p className="flex items-baseline gap-3">
            <span className="text-2xl font-bold text-blue-900">{formatPrice(price)}</span>
            {isOnSale(product) && (
              <s className="text-lg text-gray-500">
                <span className="sr-only">Regular price </span>
                {formatPrice(product.ec_price!)}
              </s>
            )}
          </p>
          <div>
            <AddToCartButton product={product} size="large" />
          </div>
          {product.ec_description && (
            <p className="leading-relaxed whitespace-pre-line text-gray-700">{product.ec_description}</p>
          )}
        </div>
      </div>
    </article>
  );
}
