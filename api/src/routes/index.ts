import { Router } from 'express'
import { saudeRotas } from './saudeRotas.js'
import { cartRoutes } from './cartRoutes.js'
import { userRoutes } from './userRoutes.js'
import { authRoutes } from './authRoutes.js'
import { livroRotas } from './livroRotas.js'


/**
 * Tudo da API vive sob /api. Cada fatia acrescenta o seu router aqui:
 *
 *   saudeRotas               fatia 0 (esqueleto)
 *   userRoutes, authRoutes   fatia A (conta)
 *   livroRotas               fatia B (catálogo)
 *   cartRoutes               fatia C (carrinho)
 */
export const rotas = Router()

rotas.use(saudeRotas)
rotas.use(cartRoutes)

rotas.use(userRoutes)
rotas.use(authRoutes)

rotas.use(livroRotas)