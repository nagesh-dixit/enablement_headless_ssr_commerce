"use client";

import { useProductView } from "@/lib/commerce-engine";
import { Product } from "@coveo/relay-event-types";
import { useEffect, useRef } from "react";

export default function ProductView(product: Product) {
  const productView = useProductView();
  const productViewEventEmitted = useRef(false);

  useEffect(() => {
    // Before hydration there is nothing to send the event with, so wait instead of marking it as sent.
    if (productViewEventEmitted.current || !productView.methods) {
      return;
    }
    productView.methods.view(product);
    productViewEventEmitted.current = true;
  }, [productView, product]);

  return null;
}
