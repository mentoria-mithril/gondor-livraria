'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { SavedCartItem } from "@/types/cart/cartTypes";
import { addCartItem, getCart, removeCartItem, updateCartItemQuantity } from "@/services/cart/cartService";
import { ErroDaApi, obterToken } from "@/services/api";

type CartContextValue = {
    items: SavedCartItem[]
    total: number
    isLoading: boolean
    hasLoadFailed: boolean
    retryLoadCart: () => void
    addToCart: (bookId: number, quantity?: number) => Promise<void>
    decreaseQuantity: (bookId: number) => Promise<void>
    increaseQuantity: (bookId: number) => Promise<void>
    isUpdatingQuantity: (bookId: number) => boolean
}

const CartContext = createContext<CartContextValue | null>(null)

function getErrorMessage(err: unknown): string {
    if (err instanceof ErroDaApi) return err.mensagemParaTela()
    if (err instanceof Error) return err.message
    return "Não foi possível atualizar o carrinho."
}

async function runCartAction(action: () => Promise<void>): Promise<boolean> {
    try {
        await action()
        return true
    } catch (err) {
        toast.error(getErrorMessage(err))
        return false
    }
}

export function CartProvider({ children }: { children: React.ReactNode }){

    const [items, setItems] = useState<SavedCartItem[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [hasLoadFailed, setHasLoadFailed] = useState(false)
    const total = items.reduce((sum, item) => sum + item.subtotal, 0)
    const updatingBookIdsRef = useRef(new Set<number>())
    const [updatingBookIds, setUpdatingBookIds] = useState<ReadonlySet<number>>(new Set())

    const fetchCartItems = useCallback(() => runCartAction(async () => {
        if(!obterToken()){
            setItems([])
            return
        }
        const cart = await getCart()
        setItems(cart.items)
    }), [])

    const finishLoadingCart = useCallback((isLoaded: boolean) => {
        setHasLoadFailed(!isLoaded)
        setIsLoading(false)
    }, [])

    useEffect(() => {
        fetchCartItems().then(finishLoadingCart)
    }, [fetchCartItems, finishLoadingCart])

    function retryLoadCart() {
        setIsLoading(true)
        setHasLoadFailed(false)
        fetchCartItems().then(finishLoadingCart)
    }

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

    function setBookUpdating(bookId: number, isUpdating: boolean) {
        if (isUpdating) updatingBookIdsRef.current.add(bookId)
        else updatingBookIdsRef.current.delete(bookId)
        setUpdatingBookIds(new Set(updatingBookIdsRef.current))
    }

    async function changeQuantity(adjustment: 1 | -1, bookId: number) {
        if (updatingBookIdsRef.current.has(bookId)) return

        const item = items.find((i) => i.bookId === bookId)
        if (!item) return

        const newQuantity = item.quantity + adjustment
        setBookUpdating(bookId, true)
        try {
            await runCartAction(async () => {
                if (newQuantity > 0) {
                    upsert(await updateCartItemQuantity(item.id, newQuantity))
                    return
                }
                await removeCartItem(item.id)
                setItems((current) => current.filter((i) => i.id !== item.id))
            })
        } finally {
            setBookUpdating(bookId, false)
        }
    }

    const increaseQuantity = (bookId: number) => changeQuantity(1, bookId)
    const decreaseQuantity = (bookId: number) => changeQuantity(-1, bookId)
    const isUpdatingQuantity = (bookId: number) => updatingBookIds.has(bookId)

    return (
        <CartContext value={{ items, total, isLoading, hasLoadFailed, retryLoadCart, addToCart, decreaseQuantity, increaseQuantity, isUpdatingQuantity }}>
            {children}
        </CartContext>
    )
}

export function useCart(){
    const cart = useContext(CartContext)
    if (!cart) throw new Error('useCart precisa estar dentro de <CartProvider>.')
    return cart
}
