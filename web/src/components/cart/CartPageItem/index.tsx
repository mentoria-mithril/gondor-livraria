import CartQuantityControl from "@/components/cart/CartQuantityControl"
import { formatCurrency } from "@/lib/format"
import type { SavedCartItem } from "@/types/cart/cartTypes"

type CartPageItemProps = {
    item: SavedCartItem
    isUpdating: boolean
    onIncrease: (bookId: number) => void
    onDecrease: (bookId: number) => void
}

export default function CartPageItem({ item, isUpdating, onIncrease, onDecrease }: Readonly<CartPageItemProps>) {
    return (
        <li className="flex gap-4 border-b border-[#D4C2A3] py-4 last:border-b-0 sm:gap-6 sm:py-6">
            <div className="flex h-28 w-20 shrink-0 items-center justify-center rounded-md bg-[#E8DCC4] sm:h-36 sm:w-28">
                {item.imageUrl && (
                    <img src={item.imageUrl} alt={item.title} className="h-full w-full object-contain" />
                )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <h2 className="font-heading line-clamp-2 text-base leading-snug sm:text-lg">{item.title}</h2>
                <p className="font-semibold sm:hidden">{formatCurrency(item.subtotal)}</p>
                <p className="text-sm text-[#6E4840]">{formatCurrency(item.unitPrice)} cada</p>

                <div className="mt-auto">
                    <CartQuantityControl
                        quantity={item.quantity}
                        isUpdating={isUpdating}
                        onIncrease={() => onIncrease(item.bookId)}
                        onDecrease={() => onDecrease(item.bookId)}
                    />
                </div>
            </div>

            <p className="hidden text-lg font-semibold sm:block">{formatCurrency(item.subtotal)}</p>
        </li>
    )
}
