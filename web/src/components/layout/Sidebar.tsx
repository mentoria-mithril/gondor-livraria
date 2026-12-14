"use client"

import Link from "next/link"
import CartItemCard from "@/components/cart/CartItemCard"
import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { useCart } from "@/hooks/cart/useCart"
import { formatCurrency } from "@/lib/format"

export function AppSidebar() {
  const { items, total, decreaseQuantity, increaseQuantity, isUpdatingQuantity } = useCart();
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex-row items-center justify-between  group-data-[collapsible=icon]:justify-center ">
        <span className="font-heading group-data-[collapsible=icon]:hidden text-lg font-semibold pl-3" >
          Gondor Livraria
        </span>
        <SidebarTrigger size="icon" className="[&_svg]:size-5 data-horizontal:mx-0 flex" />
      </SidebarHeader>
      <SidebarSeparator className="data-horizontal:mx-0" />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="h-9 text-lg font-semibold text-foreground group-data-[collapsible=icon]:-mt-9">
            Carrinho
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.length === 0 && (
                <p className="px-3 py-1 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
                  Nenhum livro no carrinho.
                </p>
              )}
              {items.map((item) => (
                <CartItemCard
                  key={item.id}
                  item={item}
                  isUpdating={isUpdatingQuantity(item.bookId)}
                  onIncrease={increaseQuantity}
                  onDecrease={decreaseQuantity}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="group-data-[collapsible=icon]:hidden">
          {items.length > 0 && (
            <>
              <p className="flex justify-between px-3 text-sm font-semibold">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </p>
              <Button
                render={<Link href="/carrinho" />}
                nativeButton={false}
                variant="outline"
                className="flex flex-col gap-2 p-2 bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/80 hover:text-sidebar-primary-foreground rounded-full"
              >
                Ir para o carrinho
              </Button>
            </>
          )}
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
