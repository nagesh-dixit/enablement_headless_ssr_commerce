import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "@/components/cart/add-to-cart-button";
import ProductView from "@/components/product-view";
import RecommendationSlots from "@/components/recommendations/recommendation-slots";
import { StandaloneProvider } from "@/components/providers/providers";
import { fetchCoveoStaticState } from "@/lib/fetch-coveo-static-state";
import { findProduct } from "@/lib/find-product";

// The deepest category path, split into its levels.
function categoryTrail(categories: string[] = []): string[] {
  const deepest = categories.reduce((longest, current) => (current.length > longest.length ? current : longest), "");
  return deepest
    .split(/[|>]/)
    .map((level) => level.trim())
    .filter(Boolean);
}

function ProductMessage({ title }: { title: string }) {
  return (
    <div className="max-w-7xl mx-auto py-16 text-center">
      <h1 className="text-2xl font-semibold text-gray-900 mb-4">{title}</h1>
      <Link href="/" className="text-blue-600 hover:underline">
        Back to the store
      </Link>
    </div>
  );
}

export default async function ProductPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const productId = searchParams.id?.toString() || "";
  const nameHint = searchParams.name?.toString() || "";

  if (!productId) {
    return <ProductMessage title="Product not found" />;
  }

  const { product, hasError } = await findProduct(productId, nameHint);
  if (!product) {
    return (
      <ProductMessage title={hasError ? "We could not load this product. Please try again." : "Product not found"} />
    );
  }

  const { navigatorContext, staticState } = await fetchCoveoStaticState("standaloneEngineDefinition");

  const name = product.ec_name ?? productId;
  const regularPrice = product.ec_price ?? 0;
  const promoPrice = product.ec_promo_price;
  const onSale = typeof promoPrice === "number" && promoPrice > 0 && promoPrice < regularPrice;
  const price = onSale ? promoPrice : regularPrice;
  const image = product.ec_images?.[0];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <nav aria-label="Breadcrumb" className="text-sm text-gray-600">
        <ol className="flex flex-wrap gap-2">
          <li>
            <Link href="/" className="text-blue-600 hover:underline">
              Home
            </Link>
          </li>
          {categoryTrail(product.ec_category).map((level, index) => (
            <li key={`${level}-${index}`}>
              <span className="mr-2">/</span>
              {level}
            </li>
          ))}
        </ol>
      </nav>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="bg-gray-50 rounded-lg p-4">
          {image && (
            <Image src={image} alt={name} width={600} height={600} priority className="w-full h-auto object-contain" />
          )}
        </div>
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-wide text-gray-500">{product.ec_brand}</p>
          <h1 className="text-3xl font-bold text-gray-900">{name}</h1>
          <p className="flex items-baseline gap-3">
            <span className="text-2xl font-bold text-blue-900">${price.toFixed(2)}</span>
            {onSale && <s className="text-lg text-gray-500">${regularPrice.toFixed(2)}</s>}
          </p>
          <p className="text-gray-700">{product.ec_description}</p>
          {/* key: a new product must remount the provider so the view event is sent again */}
          <StandaloneProvider key={productId} staticState={staticState} navigatorContext={navigatorContext.marshal}>
            <AddToCartButton product={{ ...product, ec_price: price }} size="large" />
            <ProductView productId={productId} name={name} price={price} />
          </StandaloneProvider>
        </div>
      </div>

      <RecommendationSlots slots={["viewedTogetherPdp"]} url="/product" productId={productId} />
    </div>
  );
}

export const dynamic = "force-dynamic";
