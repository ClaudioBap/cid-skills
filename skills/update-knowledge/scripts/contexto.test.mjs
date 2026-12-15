import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { normalizarTitulo, ligarPorTitulo, limparEntradas, etiqueta, respostasDoGrupo, idsComContexto } from './contexto.mjs';

const aplicadas = [
  { texto: 'O Claude Opus 4.5 está descontinuado e é retirado a 2027-01-22; a migração é para o Opus 5.5.', fonte_url: 'https://p.com/n', data_lancamento: '2026-11-23' },
  { texto: 'Outra novidade completamente diferente.', fonte_url: 'https://p.com/n', data_lancamento: '2026-11-23' },
  { texto: 'Preço novo.', fonte_url: 'https://q.com/preco', data_lancamento: '2026-11-23' },
];
const noticias = [
  { id: 'n1', titulo: 'O Claude Opus 4.5 está descontinuado e é retirado a 2027-01-22; a migração é para o Opus 5.5…', fonte_url: 'https://p.com/n' },
  { id: 'n2', titulo: 'Texto sem relação nenhuma com isto', fonte_url: 'https://p.com/n' },
  { id: 'n3', titulo: 'Outra novidade completamente diferente.', fonte_url: 'https://outro.com/n' },
];

test('normalizarTitulo: Markdown, espaços e «…»', () => {
  assert.equal(normalizarTitulo('Um  [link](http://x) **forte**…'), 'um link forte');
});

test('ligação por título e fonte_url', () => {
  const { ligadas, restantes } = ligarPorTitulo(aplicadas, noticias);
  assert.deepEqual(ligadas.map((l) => [l.noticia.id, l.aplicada.texto.slice(0, 11)]), [['n1', 'O Claude Op']]);
  assert.equal(restantes.length, 2); // a 2.ª tem outro fonte_url na notícia; a 3.ª ainda não apareceu
});

test('limparEntradas: só as que existem', () => {
  const m = new Map([['ia/a', { titulo: 'A' }]]);
  assert.deepEqual(limparEntradas([{ id: 'ia/a.md', titulo: 'errado' }, { id: 'ia/b', titulo: 'B' }, { id: 'ia/a', titulo: 'A' }], m), [{ id: 'ia/a', titulo: 'A' }]);
});

// Os ids do jornal são longos e quase iguais: o modelo recebe e devolve etiquetas curtas.
const grupo = [
  { id: '2026-11-30-aws-amazon-com-about-aws-whats-new-2026-79450821' },
  { id: '2026-11-30-aws-amazon-com-about-aws-whats-new-2026-9f843f8b' },
  { id: '2026-11-30-aws-amazon-com-about-aws-whats-new-2026-01d0d2e9' },
];

test('etiqueta: n1, n2, … pela posição no grupo', () => {
  assert.deepEqual([0, 1, 19].map(etiqueta), ['n1', 'n2', 'n20']);
});

test('respostasDoGrupo: liga cada resposta à notícia pela etiqueta', () => {
  const r = respostasDoGrupo({ itens: [{ id: 'n3', o_que_muda: 'c' }, { id: ' n1 ', o_que_muda: 'a' }] }, grupo);
  assert.deepEqual([...r].map(([id, x]) => [id, x.o_que_muda]), [[grupo[2].id, 'c'], [grupo[0].id, 'a']]);
});

test('respostasDoGrupo: uma etiqueta errada ou repetida não deita fora as certas', () => {
  const saida = { itens: [{ id: 'n1', o_que_muda: 'a' }, { id: 'n9' }, { id: grupo[1].id }, { id: 'n0' }, { id: 'n1', o_que_muda: 'outra' }] };
  const r = respostasDoGrupo(saida, grupo);
  assert.deepEqual([...r.keys()], [grupo[0].id]);
  assert.equal(r.get(grupo[0].id).o_que_muda, 'a');
});

test('respostasDoGrupo: uma resposta sem itens dá vazio', () => {
  assert.equal(respostasDoGrupo({}, grupo).size, 0);
  assert.equal(respostasDoGrupo({ itens: 'n1' }, grupo).size, 0);
});

test('idsComContexto: junta os ids dos ficheiros do dia e ignora o resto', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'contexto-'));
  try {
    writeFileSync(join(pasta, '2026-12-01.json'), JSON.stringify({ itens: [{ id: 'a' }, { id: 'b' }] }));
    writeFileSync(join(pasta, '2026-12-04.json'), JSON.stringify({ itens: [{ id: 'b' }, { id: 'c' }] }));
    writeFileSync(join(pasta, 'notas.json'), JSON.stringify({ itens: [{ id: 'z' }] }));
    writeFileSync(join(pasta, '2026-12-05.json'), 'estragado');
    assert.deepEqual([...idsComContexto(pasta)].sort(), ['a', 'b', 'c']);
    assert.equal(idsComContexto(join(pasta, 'nao-existe')).size, 0);
  } finally {
    rmSync(pasta, { recursive: true, force: true });
  }
});
