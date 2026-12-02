"use client";
// Header bag icon: opens the bag pop-up (native popover, works without JS)
// and shows the number of pieces once hydrated. Also the landing point of
// the fly-to-bag animation (data-bag-target).

import { IconButton } from "@/components/ui/icon-button";
import { format } from "@/i18n/format";
import { countPieces } from "@/lib/domain/cart";
import { BagIcon } from "@/features/layout/header-icons";
import { CART_DRAWER_ID } from "./cart-drawer";
import { useCart } from "./cart-store";

type Props = {
  labels: { bag: string; bagWithCount: string; bagWithOne: string };
};

export function CartBagLink({ labels }: Props) {
  const count = countPieces(useCart());
  const label = count === 0 ? labels.bag : count === 1 ? labels.bagWithOne : format(labels.bagWithCount, { count });

  return (
    <IconButton popoverTarget={CART_DRAWER_ID} aria-haspopup="dialog" aria-label={label} data-bag-target="">
      <BagIcon />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute -top-2 -end-2 flex h-20 min-w-20 items-center justify-center rounded-full bg-gold-500 px-5 text-[11px] font-bold text-plum-900 shadow-soft"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </IconButton>
  );
}
