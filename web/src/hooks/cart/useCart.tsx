'use client'

import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";
import type { SavedCartItem } from "@/types/cart/cartTypes";
import { addCartItem, getCart, removeCartItem, updateCartItemQuantity } from "@/services/cart/cartService";
import { ErroDaApi } from "@/services/api";

type CartContextValue = {
    items: SavedCartItem[]
    total: number
    addToCart: (bookId: number, quantity?: number) => Promise<void>
    decreaseQuantity: (bookId: number) => Promise<void>
    increaseQuantity: (bookId: number) => Promise<void>
}

const CartContext = createContext<CartContextValue | null>(null)

function getErrorMessage(err: unknown): string {
    if (err instanceof ErroDaApi) return err.mensagemParaTela()
    if (err instanceof Error) return err.message
    return "Não foi possível atualizar o carrinho."
}

async function runCartAction(action: () => Promise<void>) {
    try {
        await action()
    } catch (err) {
        toast.error(getErrorMessage(err))
    }
}

export function CartProvider({ children }: { children: React.ReactNode }){

    const [items, setItems] = useState<SavedCartItem[]>([])
    const total = items.reduce((sum, item) => sum + item.subtotal, 0)

    useEffect(() => {
        runCartAction(async () => {
            const cart = await getCart()
            setItems(cart.items)
        })
    }, [])

    function upsert(saved: SavedCartItem) {
        setItems((current) =>
            current.some((item) => item.id === saved.id)
                ? current.map((item) => (item.id === saved.id ? saved : item))
                : [...current, saved],
        )
    }

    async function addToCart(bookId: number, quantity: number = 1){
        await runCartAction(async () => {
            upsert(await addCartItem(bookId, quantity))
            toast.success('Item adicionado ao carrinho!')
        })
    }

    async function increaseQuantity(bookId: number){
        const item = items.find((i) => i.bookId === bookId)
        if (!item) return

        await runCartAction(async () => {
            upsert(await updateCartItemQuantity(item.id, item.quantity + 1))
        })
    }

    async function decreaseQuantity(bookId: number){
        const item = items.find((i) => i.bookId === bookId)
        if (!item) return

        await runCartAction(async () => {
            if (item.quantity > 1) {
                upsert(await updateCartItemQuantity(item.id, item.quantity - 1))
                return
            }
            await removeCartItem(item.id)
            setItems((current) => current.filter((i) => i.id !== item.id))
        })
    }

    return (
        <CartContext value={{ items, total, addToCart, decreaseQuantity, increaseQuantity }}>
            {children}
        </CartContext>
    )
}

export function useCart(){
    const cart = useContext(CartContext)
    if (!cart) throw new Error('useCart precisa estar dentro de <CartProvider>.')
    return cart
}
