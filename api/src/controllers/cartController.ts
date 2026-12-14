import type { Request, Response } from 'express';
import * as cartService from '../services/cartService.js'
import { AddItemBody, ItemIdParams, UpdateQuantityBody } from '../schemas/cartSchema.js';
import { ErroDeDominio } from '../errors/ErroDeDominio.js';


function requireUserId(req: Request): string {
    if (!req.usuarioId) throw new ErroDeDominio('Faça login para continuar.', 401);
    return req.usuarioId;
}

export async function addItem(req: Request, res: Response): Promise<void> {
    const userId = requireUserId(req);
    const { bookId, quantity } = AddItemBody.parse(req.body);

    const item = await cartService.addItem(userId, bookId, quantity)
    res.status(201).json(item);
}

export async function getCart(req: Request, res: Response): Promise<void> {
    const userId = requireUserId(req);

    const cart = await cartService.getCart(userId);
    res.status(200).json(cart)
}

export async function updateItemQuantity(req: Request, res: Response): Promise<void> {
    const userId = requireUserId(req);
    const {itemId} = ItemIdParams.parse(req.params);
    const {quantity} = UpdateQuantityBody.parse(req.body);

    const updatedItem = await cartService.updateItemQuantity(userId, itemId, quantity);
    res.status(200).json(updatedItem);
}

export async function removeItem(req: Request, res: Response): Promise<void> {
    const userId = requireUserId(req);
    const {itemId} = ItemIdParams.parse(req.params);

    await cartService.removeItem(userId, itemId);
    res.status(204).send();
}
