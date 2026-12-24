import { createHash } from 'node:crypto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ErroDeDominio } from '../errors/ErroDeDominio.js';
import { login, logout, usuarioDaSessao, DIAS_DE_SESSAO, type AuthDependencies } from './authService.js';

function sha256(valor: string): string {
    return createHash('sha256').update(valor).digest('hex');
}

const agora = new Date('2026-10-28T12:00:00.000Z');

const usuario = {
    id: 'uuid-ana',
    nome: 'Ana',
    email: 'ana@exemplo.com',
    senha: 'hash-da-senha',
    dtCriacao: new Date('2026-01-01T00:00:00.000Z'),
};

function dependencias(sobrescrever: Partial<AuthDependencies> = {}) {
    const sessoesCriadas: { token: string; usuarioId: string; expiraEm: Date }[] = [];
    const datasDeLimpeza: Date[] = [];
    const deps: AuthDependencies = {
        findUserForAuthentication: async () => usuario,
        comparePassword: async () => true,
        criarSessao: async (dados: { token: string; usuarioId: string; expiraEm: Date }) => {
            sessoesCriadas.push(dados);
        },
        buscarSessao: async () => null,
        apagarSessao: async () => {},
        apagarSessoesExpiradas: async (data: Date) => {
            datasDeLimpeza.push(data);
        },
        agora: () => agora,
        ...sobrescrever,
    };
    return { deps, sessoesCriadas, datasDeLimpeza };
}

function erro401(erro: unknown): boolean {
    assert.ok(erro instanceof ErroDeDominio);
    assert.equal(erro.status, 401);
    return true;
}

test('login certo cria a sessão com o sha256 do token e devolve o token puro sem a senha', async () => {
    const { deps, sessoesCriadas } = dependencias();

    const resultado = await login({ email: 'ana@exemplo.com', senha: '123456' }, deps);

    assert.equal(sessoesCriadas.length, 1);
    assert.match(resultado.token, /^[0-9a-f]{64}$/);
    assert.notEqual(sessoesCriadas[0]?.token, resultado.token);
    assert.equal(sessoesCriadas[0]?.token, sha256(resultado.token));
    assert.equal(sessoesCriadas[0]?.usuarioId, 'uuid-ana');
    assert.equal(resultado.expiraEm.getTime() - agora.getTime(), DIAS_DE_SESSAO * 24 * 60 * 60 * 1000);
    assert.equal('senha' in resultado.usuario, false);
});

test('email inexistente e senha errada devolvem o mesmo 401', async () => {
    const semUsuario = dependencias({ findUserForAuthentication: async () => null }).deps;
    const senhaErrada = dependencias({ comparePassword: async () => false }).deps;

    const mensagens: string[] = [];
    for (const deps of [semUsuario, senhaErrada]) {
        await assert.rejects(() => login({ email: 'ana@exemplo.com', senha: 'errada' }, deps), (erro: unknown) => {
            erro401(erro);
            mensagens.push((erro as Error).message);
            return true;
        });
    }
    assert.equal(mensagens[0], mensagens[1]);
});

test('senha errada não cria sessão', async () => {
    const { deps, sessoesCriadas } = dependencias({ comparePassword: async () => false });

    await assert.rejects(() => login({ email: 'ana@exemplo.com', senha: 'errada' }, deps), erro401);
    assert.equal(sessoesCriadas.length, 0);
});

test('login certo apaga sessões expiradas usando a data atual', async () => {
    const { deps, datasDeLimpeza } = dependencias();

    await login({ email: 'ana@exemplo.com', senha: '123456' }, deps);

    assert.equal(datasDeLimpeza.length, 1);
    assert.equal(datasDeLimpeza[0]?.getTime(), agora.getTime());
});

test('email inexistente e senha errada não apagam sessões expiradas', async () => {
    const semUsuario = dependencias({ findUserForAuthentication: async () => null });
    const senhaErrada = dependencias({ comparePassword: async () => false });

    await assert.rejects(() => login({ email: 'ana@exemplo.com', senha: '123456' }, semUsuario.deps), erro401);
    await assert.rejects(() => login({ email: 'ana@exemplo.com', senha: 'errada' }, senhaErrada.deps), erro401);

    assert.equal(semUsuario.datasDeLimpeza.length, 0);
    assert.equal(senhaErrada.datasDeLimpeza.length, 0);
});

test('sessão válida busca pelo sha256 do token e devolve o dono', async () => {
    const tokenDoCliente = 'token-qualquer';
    let tokenBuscado: string | undefined;
    const { deps } = dependencias({
        buscarSessao: async (token) => {
            tokenBuscado = token;
            return { usuarioId: 'uuid-ana', expiraEm: new Date('2026-11-01T00:00:00.000Z') };
        },
    });

    assert.equal(await usuarioDaSessao(tokenDoCliente, deps), 'uuid-ana');
    assert.notEqual(tokenBuscado, tokenDoCliente);
    assert.equal(tokenBuscado, sha256(tokenDoCliente));
});

test('quem ler o hash na tabela sessao não consegue usar a sessão', async () => {
    const tabelaSessao = new Map<string, { usuarioId: string; expiraEm: Date }>();
    const { deps } = dependencias({
        criarSessao: async ({ token, usuarioId, expiraEm }) => {
            tabelaSessao.set(token, { usuarioId, expiraEm });
        },
        buscarSessao: async (token) => tabelaSessao.get(token) ?? null,
    });

    const { token } = await login({ email: 'ana@exemplo.com', senha: '123456' }, deps);
    const [hashArmazenado] = [...tabelaSessao.keys()];

    assert.ok(hashArmazenado);
    assert.equal(await usuarioDaSessao(token, deps), 'uuid-ana');
    await assert.rejects(() => usuarioDaSessao(hashArmazenado, deps), erro401);
});

test('token que não existe e sessão expirada dão 401', async () => {
    const inexistente = dependencias().deps;
    const expirada = dependencias({
        buscarSessao: async () => ({ usuarioId: 'uuid-ana', expiraEm: new Date('2026-10-28T11:59:59.000Z') }),
    }).deps;

    await assert.rejects(() => usuarioDaSessao('nao-existe', inexistente), erro401);
    await assert.rejects(() => usuarioDaSessao('token-velho', expirada), erro401);
});

test('logout apaga a sessão usando o sha256 do token', async () => {
    const tokenDoCliente = 'token-para-sair';
    const tokensApagados: string[] = [];
    const { deps } = dependencias({
        apagarSessao: async (token) => {
            tokensApagados.push(token);
        },
    });

    await logout(tokenDoCliente, deps);

    assert.equal(tokensApagados.length, 1);
    assert.notEqual(tokensApagados[0], tokenDoCliente);
    assert.equal(tokensApagados[0], sha256(tokenDoCliente));
});
