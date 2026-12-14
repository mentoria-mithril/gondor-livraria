export interface SavedCartItem {
    id: string;
    bookId: number;
    title: string;
    unitPrice: number;
    quantity: number;
    subtotal: number;
    imageUrl?: string | null;
}

export interface SavedCart {
    items: SavedCartItem[];
    total: number;
}
