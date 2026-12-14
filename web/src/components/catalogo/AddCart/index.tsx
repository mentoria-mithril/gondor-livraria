'use client';

import {useState} from "react";
import {Button} from "@/components/ui/button";
import {ShoppingCart} from "lucide-react";
import { useCart } from "@/hooks/cart/useCart";
import { formatCurrency } from "@/lib/format";
import { useRouter } from "next/navigation";
import { obterToken } from "@/services/api";

interface AdicionarCarrinhoProps {
    livroId: number;
    preco: number;
    estoque: number;
}

export default function AdicionarCarrinho({livroId, preco, estoque}: Readonly<AdicionarCarrinhoProps>) {
    const [quantidade, setQuantidade] = useState(1);
    const [isAddingToCart, setIsAddingToCart] = useState(false);
    const { addToCart } = useCart();
    const precoFormatado = formatCurrency(preco);
    const esgotado = estoque === 0;
    const router = useRouter();

    const diminuir = () => setQuantidade((atual) => Math.max(atual - 1, 1));
    const aumentar = () => setQuantidade((atual) => Math.min(atual + 1, estoque));

    async function addSelectedQuantityToCart() {
        if(!obterToken()){
            router.push('/login');
            return;
        }

        setIsAddingToCart(true);
        try {
            await addToCart(livroId, quantidade);
        } finally {
            setIsAddingToCart(false);
        }
    }

    return (
        <div className="flex items-center gap-4">
            <p className='text-2xl font-semibold'>{precoFormatado}</p>

            <div className="flex items-center gap-2">
                <Button onClick={diminuir} disabled={quantidade <=1}>-</Button>
                <span className='text-2xl font-semibold'>{quantidade}</span>
                <Button onClick={aumentar} disabled={quantidade >= estoque}>+</Button>
            </div>

            <Button className='flex-1' disabled={esgotado || isAddingToCart} onClick={addSelectedQuantityToCart}>
                <ShoppingCart className='h-4 w-4'/>
                {esgotado ? 'Livro fora de estoque' : 'Adicionar ao Carrinho'}
            </Button>
        </div>
    );
}
