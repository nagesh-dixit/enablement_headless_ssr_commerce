"use client";

import type { Product } from "@coveo/headless-react/ssr-commerce";
import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "./cart/add-to-cart-button";
import { htmlToText } from "@/lib/html-to-text";
import ProductView from "./product-view";

export default function ProductDetails({ product }: { product: Product }) {
  const productId = (product.ec_product_id ?? product.permanentid)!;
  const price = product.ec_price ?? 0;
  const promo = product.ec_promo_price;
  const onSale = promo !== null && promo !== undefined && promo < price;
  const categories = product.ec_category ?? [];
  const description = htmlToText(product.ec_description ?? "");

  // Only fields that have a value are listed; the product ID is always shown.
  const specs: { label: string; value: string }[] = [
    { label: "Product ID", value: String(productId) },
    { label: "Color", value: product.ec_color ?? "" },
    { label: "Gender", value: product.ec_gender ?? "" },
    { label: "Brand", value: product.ec_brand ?? "" },
    { label: "Category", value: categories.join(", ") },
    { label: "Rating", value: product.ec_rating != null ? `${product.ec_rating} / 5` : "" },
    {
      label: "Availability",
      value: product.ec_in_stock == null ? "" : product.ec_in_stock ? "In stock" : "Out of stock",
    },
    { label: "Item group", value: product.ec_item_group_id ?? "" },
  ].filter((spec) => spec.value);

  return (
    <div className="container mx-auto px-4 py-8">
      <ProductView productId={productId} name={product.ec_name ?? ""} price={onSale ? promo : price} />

      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-gray-600">
        <Link href="/" className="text-blue-700 hover:underline">
          Home
        </Link>
        {categories.map((category) => (
          <span key={category}>
            {" / "}
            {category}
          </span>
        ))}
      </nav>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="flex justify-center rounded-lg border border-gray-200 bg-gray-50 p-4">
          {product.ec_images?.[0] && (
            <Image
              src={product.ec_images[0]}
              alt={product.ec_name ?? ""}
              width={600}
              height={600}
              priority
              className="h-auto w-full object-contain"
            />
          )}
        </div>

        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-bold">{product.ec_name}</h1>
          {product.ec_brand && <p className="text-gray-600">by {product.ec_brand}</p>}
          <p className="flex items-baseline gap-3 text-2xl font-bold text-blue-900">
            {onSale ? (
              <>
                <span>${promo}</span>
                <span className="text-lg font-normal text-gray-500 line-through">${price}</span>
              </>
            ) : (
              <span>${price}</span>
            )}
          </p>
          {description && <p className="whitespace-pre-line text-gray-700">{description}</p>}
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t border-gray-200 pt-4 text-sm">
            {specs.map((spec) => (
              <div key={spec.label} className="contents">
                <dt className="font-medium text-gray-500">{spec.label}</dt>
                <dd className="text-gray-900">{spec.value}</dd>
              </div>
            ))}
          </dl>
          <div>
            <AddToCartButton product={product} size="large" />
          </div>
        </div>
      </div>
    </div>
  );
}
