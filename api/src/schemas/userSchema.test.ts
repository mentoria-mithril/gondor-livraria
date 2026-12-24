import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerUserSchema } from './userSchema.js';

test('aceita cadastro com senha de 72 caracteres', () => {
    const resultado = registerUserSchema.safeParse({
        nome: 'Ana',
        email: 'ana@exemplo.com',
        senha: 'a'.repeat(72),
    });

    assert.equal(resultado.success, true);
});

test('rejeita cadastro com senha de 73 caracteres', () => {
    const resultado = registerUserSchema.safeParse({
        nome: 'Ana',
        email: 'ana@exemplo.com',
        senha: 'a'.repeat(73),
    });

    assert.equal(resultado.success, false);
    if (!resultado.success) {
        assert.ok(resultado.error.issues.some((issue) => issue.path.includes('senha')));
    }
});
