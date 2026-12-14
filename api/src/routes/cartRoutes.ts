import { Router } from 'express';
import * as cartController from '../controllers/cartController.js'
import { envolver } from '../middlewares/envolver.js';
import { autenticar } from "../middlewares/autenticar.js";


export const cartRoutes = Router()


cartRoutes.get('/carts',envolver(autenticar), envolver(cartController.getCart))
cartRoutes.post('/carts/items', envolver(autenticar), envolver(cartController.addItem));
cartRoutes.patch('/carts/items/:itemId', envolver(autenticar), envolver(cartController.updateItemQuantity));
cartRoutes.delete('/carts/items/:itemId', envolver(autenticar), envolver(cartController.removeItem))
