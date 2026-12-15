import { useQuery } from "@tanstack/react-query";
import { getCartQueryOptions } from "@/lib/useQuery/queryOptions";

export function Cart() {
  const { data: cart } = useQuery(getCartQueryOptions);
  if (!cart || cart.length === 0) {
    return null;
  }
  const totalQuantity = cart.reduce((acc, item) => acc + item.quantity, 0);
  return (
    <div className="bg-accent2 text-accent1 absolute -top-1 -right-3 rounded-full px-1 text-xs">
      {totalQuantity}
    </div>
  );
}
