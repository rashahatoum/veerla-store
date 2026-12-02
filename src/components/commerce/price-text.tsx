import { formatMoney } from "@/lib/domain/money";
import type { Price } from "@/types/catalog";

type Props = {
  price: Price;
  sypSuffix: string;
  className?: string;
};

/**
 * Both currencies; CSS shows the one chosen in <html data-currency>.
 * Synchronous twin of <Price> for client components (labels passed in).
 */
export function PriceText({ price, sypSuffix, className }: Props) {
  return (
    <span className={className}>
      <span data-price="usd" dir="ltr">
        {formatMoney(price.usd, sypSuffix)}
      </span>
      <span data-price="syp">{formatMoney(price.syp, sypSuffix)}</span>
    </span>
  );
}
