"use client";

import { mutationOptions, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { X } from "lucide-react";
import { removeFromCart } from "@/lib/actions";

export function RemoveFromCartButton({
  productSlug,
  productName,
}: {
  productSlug: string;
  productName: string;
}) {
  const removeFromCartServerFn = useServerFn(removeFromCart);
  const { mutate: handleRemove, isPending } = useMutation(
    mutationOptions({
      mutationFn: removeFromCartServerFn,
      onSettled: (_1, _2, _3, _4, context) => {
        context.client.invalidateQueries({ queryKey: ["cart"] });
      },
    }),
  );

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => handleRemove({ data: { productSlug } })}
      aria-label={`Remove ${productName} from cart`}
    >
      <X className="h-6 w-6" />
    </button>
  );
}
