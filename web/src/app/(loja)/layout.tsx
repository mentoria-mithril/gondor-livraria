import { CartProvider } from "@/hooks/cart/useCart";

export default function LojaLayout({ children }: { children: React.ReactNode }) {
    return <CartProvider>{children}</CartProvider>
}
