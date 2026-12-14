'use client'

import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import CartPageItem from "@/components/cart/CartPageItem"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { useCart } from "@/hooks/cart/useCart"
import { formatCurrency } from "@/lib/format"

export default function CarrinhoPage() {
    const { items, total, isLoading, hasLoadFailed, retryLoadCart, increaseQuantity, decreaseQuantity, isUpdatingQuantity } = useCart()
    const unitCount = items.reduce((sum, item) => sum + item.quantity, 0)
    const unitCountLabel = unitCount === 1 ? "1 item" : `${unitCount} itens`
    const hasLoadSucceeded = !isLoading && !hasLoadFailed
    const isEmpty = hasLoadSucceeded && items.length === 0
    const hasItems = hasLoadSucceeded && items.length > 0
    const subtotalLabel = (
        <>
            Subtotal ({unitCountLabel}): <span className="font-semibold">{formatCurrency(total)}</span>
        </>
    )

    return (
        <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-6 text-[#4A1F1F] sm:gap-6 sm:px-6 sm:py-10 lg:grid-cols-[1fr_20rem] lg:items-start">
            <Card className="px-4 sm:px-6">
                <header className="flex items-end justify-between border-b border-[#D4C2A3] pb-3">
                    <div className="flex flex-col gap-1">
                        <h1 className="font-heading text-2xl text-[#A60321] sm:text-3xl">Carrinho de compras</h1>
                        <Link href="/catalogo" className="flex w-fit items-center gap-2 text-sm hover:underline">
                            <ArrowLeft className="h-4 w-4" />
                            Voltar ao catálogo
                        </Link>
                    </div>
                    {hasItems && <span className="hidden text-sm text-[#6E4840] sm:inline">Preço</span>}
                </header>

                {isLoading && (
                    <ul aria-busy="true" aria-label="Carregando carrinho">
                        {[1, 2].map((placeholderKey) => (
                            <li key={placeholderKey} className="flex gap-4 border-b border-[#D4C2A3] py-4 last:border-b-0 sm:gap-6 sm:py-6">
                                <Skeleton className="h-28 w-20 shrink-0 rounded-md bg-[#E8DCC4] sm:h-36 sm:w-28" />
                                <div className="flex flex-1 flex-col gap-2">
                                    <Skeleton className="h-5 w-3/4 bg-[#E8DCC4]" />
                                    <Skeleton className="h-4 w-1/3 bg-[#E8DCC4]" />
                                    <Skeleton className="mt-auto h-8 w-28 rounded-full bg-[#E8DCC4]" />
                                </div>
                            </li>
                        ))}
                    </ul>
                )}

                {!isLoading && hasLoadFailed && (
                    <Empty>
                        <EmptyHeader>
                            <EmptyTitle className="font-heading text-xl">Não foi possível carregar o carrinho</EmptyTitle>
                            <EmptyDescription>Verifique sua conexão e tente de novo.</EmptyDescription>
                        </EmptyHeader>
                        <EmptyContent>
                            <Button
                                variant="outline"
                                className="rounded-full border-[#A60321] text-[#A60321] hover:bg-[#A60321]/10"
                                onClick={retryLoadCart}
                            >
                                Tentar novamente
                            </Button>
                        </EmptyContent>
                    </Empty>
                )}

                {isEmpty && (
                    <Empty>
                        <EmptyHeader>
                            <EmptyTitle className="font-heading text-xl">Seu carrinho está vazio</EmptyTitle>
                            <EmptyDescription>Escolha um livro no catálogo para começar.</EmptyDescription>
                        </EmptyHeader>
                        <EmptyContent>
                            <Link href="/catalogo" className="text-sm text-[#A60321] hover:underline">
                                Ver o catálogo
                            </Link>
                        </EmptyContent>
                    </Empty>
                )}

                {hasItems && (
                    <ul>
                        {items.map((item) => (
                            <CartPageItem
                                key={item.id}
                                item={item}
                                isUpdating={isUpdatingQuantity(item.bookId)}
                                onIncrease={increaseQuantity}
                                onDecrease={decreaseQuantity}
                            />
                        ))}
                    </ul>
                )}

                {hasItems && (
                    <p className="hidden border-t border-[#D4C2A3] pt-3 text-right text-lg lg:block">
                        {subtotalLabel}
                    </p>
                )}
            </Card>

            <Card className="gap-4 px-4 sm:px-6 lg:sticky lg:top-6">
                <p className="text-lg">{subtotalLabel}</p>
                <Button
                    disabled
                    className="h-10 rounded-full bg-[#A60321] text-[#F2E9D8] hover:bg-[#A60321]/80"
                >
                    Fechar pedido
                </Button>
            </Card>
        </div>
    )
}
