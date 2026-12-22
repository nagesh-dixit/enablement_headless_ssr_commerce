"use client";

import { Product, ProductList, Recommendations } from "@coveo/headless-react/ssr-commerce";
import { ShoppingCartIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { useCart } from "@/lib/commerce-engine";
import { useMockServerCartService } from "../providers/server-cart-provider";

export interface AddToCartButtonProps {
  product: Product;
  methods?: Omit<Recommendations, "state" | "subscribe"> | Omit<ProductList, "state" | "subscribe"> | undefined;
  /** "large" is used on the product page; cards keep the small default. */
  size?: "small" | "large";
}

export default function AddToCartButton({ product, methods, size = "small" }: AddToCartButtonProps) {
  const { addToCart, isLoading } = useMockServerCartService();
  const coveoHeadlessCart = useCart();
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCart = async () => {
    setIsAdding(true);
    const productId = (product.ec_product_id ?? product.permanentid)!;
    // updateItemQuantity takes the new total, not the number of units added.
    const inCart = coveoHeadlessCart.state.items.find((item) => item.productId === productId)?.quantity ?? 0;
    try {
      await addToCart(product);
      // Update Coveo Headless Cart internal state, and send an analytics event
      coveoHeadlessCart.methods?.updateItemQuantity({
        productId,
        name: product.ec_name!,
        price: product.ec_price!,
        quantity: inCart + 1,
      });

      // Recommendation and product-list cards both expose interactiveProduct; only call it when present.
      methods?.interactiveProduct({ options: { product } }).select();
    } catch (error) {
      console.error("Failed to add to cart:", error);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <button
      onClick={handleAddToCart}
      disabled={isAdding || isLoading || !coveoHeadlessCart.methods}
      aria-label="Add to cart"
      className={`bg-gray-100 border border-gray-300 text-gray-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:shadow-md font-medium rounded-md transition-all duration-200 ease-in-out flex items-center cursor-pointer transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:bg-gray-100 disabled:hover:text-gray-700 disabled:hover:border-gray-300 ${size === "large" ? "py-3 px-6 text-base" : "py-0.5 px-2 text-xs"}`}
    >
      <ShoppingCartIcon className="h-4 w-4 mr-1" />
      {isAdding ? "Adding..." : "Add"}
    </button>
  );
}
