"use client";

import { useProductView } from "@/lib/commerce-engine";
import { useEffect, useRef } from "react";

interface ProductViewProps {
  productId: string;
  name: string;
  price: number;
}

export default function ProductView(product: ProductViewProps) {
  const productView = useProductView();
  const productViewEventEmitted = useRef(false);

  useEffect(() => {
    if (productViewEventEmitted.current) {
      return;
    }
    productView.methods?.view(product);
    productViewEventEmitted.current = true;
  }, [productView, product]);

  return null;
}
