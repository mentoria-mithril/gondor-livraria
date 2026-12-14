import { Minus, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"

type CartQuantityControlProps = {
    quantity: number
    isUpdating: boolean
    size?: "xs" | "sm"
    onIncrease: () => void
    onDecrease: () => void
}

export default function CartQuantityControl({ quantity, isUpdating, size = "sm", onIncrease, onDecrease }: Readonly<CartQuantityControlProps>) {
    const isLastUnit = quantity === 1
    const buttonSize = size === "xs" ? "icon-xs" : "icon-sm"

    return (
        <div
            role="group"
            aria-label="Quantidade"
            className="flex w-fit items-center gap-1 rounded-full border-2 border-[#A60321] px-1"
        >
            <Button
                variant="ghost"
                size={buttonSize}
                className="rounded-full hover:bg-[#A60321]/10"
                disabled={isUpdating}
                aria-label={isLastUnit ? "Remover do carrinho" : "Diminuir quantidade"}
                onClick={onDecrease}
            >
                {isLastUnit ? <Trash2 /> : <Minus />}
            </Button>
            <span className="min-w-6 text-center font-semibold">{quantity}</span>
            <Button
                variant="ghost"
                size={buttonSize}
                className="rounded-full hover:bg-[#A60321]/10"
                disabled={isUpdating}
                aria-label="Aumentar quantidade"
                onClick={onIncrease}
            >
                <Plus />
            </Button>
        </div>
    )
}
