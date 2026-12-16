import assert from 'node:assert/strict';
import { test } from 'node:test';
import { falhasDoEcra, lerArgumentos, nomeDoEcra } from './provar-ecra.mjs';

const limpa = { axe: [], paginaDesloca: false, larguraConteudo: 390, largura: 390, tabelasLargas: [], lcp: 900, cls: 0.01 };

test('sem opções, ficam as três larguras e os dois temas', () => {
  const o = lerArgumentos(['http://localhost:3000/entrar']);
  assert.deepEqual(o.larguras, [390, 1440, 1600]);
  assert.deepEqual(o.temas, ['claro', 'escuro']);
  assert.equal(o.orcamento, false);
});

test('recusa uma largura fora do intervalo, um tema desconhecido e a falta de endereço', () => {
  assert.throws(() => lerArgumentos(['http://localhost', '--larguras', '200']), /larguras/);
  assert.throws(() => lerArgumentos(['http://localhost', '--temas', 'sepia']), /temas/);
  assert.throws(() => lerArgumentos(['--orcamento']), /endereço/);
  assert.throws(() => lerArgumentos(['http://localhost', '--saida']), /Falta o valor/);
});

test('o nome da captura sai do endereço, sem carateres de caminho', () => {
  assert.equal(nomeDoEcra('http://localhost:3000/cursos/12?aba=notas'), 'localhost-cursos-12-aba-notas');
  assert.equal(nomeDoEcra('file:///C:/tmp/'), 'C-tmp');
});

test('um ecrã limpo não tem falhas', () => {
  assert.deepEqual(falhasDoEcra(limpa, true), []);
});

test('o axe, o deslocamento da página e uma tabela larga contam sempre', () => {
  const falhas = falhasDoEcra(
    {
      ...limpa,
      axe: [{ id: 'image-alt', impacto: 'critical', nos: 2 }],
      paginaDesloca: true,
      larguraConteudo: 520,
      tabelasLargas: [{ indice: 1, tabela: 700, sitio: 358 }],
    },
    false,
  );
  assert.equal(falhas.length, 3);
  assert.match(falhas[0], /image-alt/);
});

test('o LCP e o CLS só contam com o orçamento pedido', () => {
  const lenta = { ...limpa, lcp: 4000, cls: 0.3 };
  assert.deepEqual(falhasDoEcra(lenta, false), []);
  assert.equal(falhasDoEcra(lenta, true).length, 2);
});
