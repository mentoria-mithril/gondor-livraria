import { obterToken, request } from '../api'
import { SavedCart, SavedCartItem } from '../../types/cart/cartTypes'

function authHeader(): Record<string, string>{
    const token = obterToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
}

export async function getCart(): Promise<SavedCart> {
    return await request<SavedCart>('/carts', {
        headers: authHeader(),
    })
}

export async function addCartItem(bookId: number, quantity: number): Promise<SavedCartItem> {
    return await request<SavedCartItem>('/carts/items', {
        method: 'POST',
        headers: authHeader(),
        body: JSON.stringify({ bookId, quantity }),
    })
}

export async function updateCartItemQuantity(itemId: string, quantity: number): Promise<SavedCartItem> {
    return await request<SavedCartItem>(`/carts/items/${itemId}`, {
        method: 'PATCH',
        headers: authHeader(),
        body: JSON.stringify({ quantity }),
    })
}

export async function removeCartItem(itemId: string): Promise<void> {
    return await request<void>(`/carts/items/${itemId}`, {
        method: 'DELETE',
        headers: authHeader(),
    })
}