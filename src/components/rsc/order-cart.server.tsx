import "@tanstack/react-start/server-only";
import type { ReactNode } from "react";
import { Link } from "@/components/ui/link";
import { RemoveFromCartButton } from "@/components/remove-from-cart-button";
import { queryDetailedCart } from "@/lib/cart.server";

export async function OrderCartView({
  placeOrderSlot,
}: {
  placeOrderSlot?: ReactNode;
}) {
  const cart = await queryDetailedCart();
  const totalCost = cart.reduce(
    (acc, item) => acc + item.quantity * Number(item.price),
    0,
  );

  return (
    <div className="flex grid-cols-3 flex-col gap-8 pt-4 lg:grid">
      <div className="col-span-2">
        {cart.length > 0 && (
          <div className="pb-4">
            <p className="text-accent1 font-semibold">Delivers in 2-4 weeks</p>
            <p className="text-sm text-gray-500">Need this sooner?</p>
          </div>
        )}
        {cart.length > 0 ? (
          <div className="flex flex-col space-y-10">
            {cart.map((product) => {
              const cost = (Number(product.price) * product.quantity).toFixed(
                2,
              );
              return (
                <div
                  key={product.slug}
                  className="flex flex-row items-center justify-between border-t border-gray-200 pt-4"
                >
                  <Link
                    preload="intent"
                    to="/products/$category/$subcategory/$product"
                    params={{
                      category: product.subcategory.subcollection.category_slug,
                      subcategory: product.subcategory.slug,
                      product: product.slug,
                    }}
                  >
                    <div className="flex flex-row space-x-2">
                      <div className="flex h-24 w-24 items-center justify-center bg-gray-100">
                        <img
                          loading="eager"
                          decoding="sync"
                          src={product.image_url ?? "/placeholder.svg"}
                          alt="Product"
                          width={256}
                          height={256}
                        />
                      </div>
                      <div className="max-w-[100px] flex-grow sm:max-w-full">
                        <h2 className="font-semibold">{product.name}</h2>
                        <p className="text-sm md:text-base">
                          {product.description}
                        </p>
                      </div>
                    </div>
                  </Link>
                  <div className="flex items-center justify-center md:space-x-10">
                    <div className="flex flex-col-reverse md:flex-row md:gap-4">
                      <p>{product.quantity}</p>
                      <div className="flex md:block">
                        <div className="min-w-8 text-sm md:min-w-24 md:text-base">
                          <p>${Number(product.price).toFixed(2)} each</p>
                        </div>
                      </div>
                      <div className="min-w-24">
                        <p className="font-semibold">${cost}</p>
                      </div>
                    </div>
                    <RemoveFromCartButton
                      productSlug={product.slug}
                      productName={product.name}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p>No items in cart</p>
        )}
      </div>

      <div className="space-y-4">
        <div className="rounded bg-gray-100 p-4">
          <p className="font-semibold">
            Merchandise <span> ${totalCost.toFixed(2)}</span>
          </p>
          <p className="text-sm text-gray-500">
            Applicable shipping and tax will be added.
          </p>
        </div>
        {placeOrderSlot}
      </div>
    </div>
  );
}
