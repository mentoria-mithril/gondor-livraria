import { SidebarMenuItem } from "@/components/ui/sidebar"
import { Item, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions } from "@/components/ui/item"
import { SavedCartItem } from "@/types/cart/cartTypes"
import CartQuantityControl from "@/components/cart/CartQuantityControl"
import { formatCurrency } from "@/lib/format"
type Props = {
    item: SavedCartItem
    isUpdating: boolean
    onIncrease: (bookId: number) => void
    onDecrease: (bookId: number) => void
}

export default function CartItemCard(props: Props) {
    return(
        <SidebarMenuItem>
            <Item>
                {props.item.imageUrl && (
                    <ItemMedia variant="image" className="w-16 h-16 [&_img]:object-contain group-data-[collapsible=icon]:hidden">
                        <img src={props.item.imageUrl} alt={props.item.title}/>
                    </ItemMedia>
                )}
                <ItemContent className="group-data-[collapsible=icon]:hidden">
                    <ItemTitle><span className="line-clamp-2">{props.item.title}</span></ItemTitle>
                    <ItemDescription>{formatCurrency(props.item.subtotal)}</ItemDescription>
                    <ItemActions className="group-data-[collapsible=icon]:hidden">
                        <CartQuantityControl
                            size="xs"
                            quantity={props.item.quantity}
                            isUpdating={props.isUpdating}
                            onIncrease={() => props.onIncrease(props.item.bookId)}
                            onDecrease={() => props.onDecrease(props.item.bookId)}
                        />
                    </ItemActions>
                </ItemContent>
            </Item>
         </SidebarMenuItem>
    )
}