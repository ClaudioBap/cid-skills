#!/usr/bin/env node
// Prova repetível de um ecrã: abre cada endereço em cada largura e tema, corre o axe, mede o deslocamento
// horizontal (a página e cada tabela), tira o LCP, o CLS e o TBT dessa carga e guarda uma captura.
// Corre-se na pasta do projeto, que tem de ter `playwright` e `axe-core` instalados.
//
// Uso: node provar-ecra.mjs <url> [<url> ...] [--larguras 390,1440,1600] [--temas claro,escuro]
//        [--saida provas/ecra] [--sessao <storageState.json>] [--esperar <seletor>] [--orcamento]
// Sai com 1 se houver violações do axe ou deslocamento horizontal (com --orcamento, também se o LCP ou
// o CLS passarem do limiar), com 2 num erro de uso e com 0 no resto.

import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import process from 'node:process';

// Limiares de «bom» de knowledge/design/desempenho-web-core-web-vitals.md.
const LCP_MAX_MS = 2500;
const CLS_MAX = 0.1;
const ETIQUETAS_WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

function uso(mensagem) {
  if (mensagem) console.error(mensagem);
  console.error(
    'Uso: node provar-ecra.mjs <url> [<url> ...] [--larguras 390,1440,1600] [--temas claro,escuro] [--saida provas/ecra] [--sessao <ficheiro>] [--esperar <seletor>] [--orcamento]',
  );
  process.exit(2);
}

export function lerArgumentos(argv) {
  const opcoes = {
    urls: [],
    larguras: [390, 1440, 1600],
    temas: ['claro', 'escuro'],
    saida: 'provas/ecra',
    sessao: null,
    esperar: null,
    orcamento: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const valor = () => {
      if (i + 1 >= argv.length) throw new Error(`Falta o valor de ${a}.`);
      return argv[++i];
    };
    if (a === '--larguras') {
      opcoes.larguras = valor().split(',').map(Number);
      if (opcoes.larguras.some((l) => !Number.isInteger(l) || l < 320 || l > 3840)) {
        throw new Error('As larguras são inteiros entre 320 e 3840, separados por vírgula.');
      }
    } else if (a === '--temas') {
      opcoes.temas = valor().split(',');
      if (opcoes.temas.some((t) => t !== 'claro' && t !== 'escuro')) {
        throw new Error('Os temas são «claro» e «escuro».');
      }
    } else if (a === '--saida') opcoes.saida = valor();
    else if (a === '--sessao') opcoes.sessao = valor();
    else if (a === '--esperar') opcoes.esperar = valor();
    else if (a === '--orcamento') opcoes.orcamento = true;
    else if (a.startsWith('--')) throw new Error(`Não conheço a opção ${a}.`);
    else opcoes.urls.push(a);
  }
  if (!opcoes.urls.length) throw new Error('Falta pelo menos um endereço.');
  return opcoes;
}

/** Nome de ficheiro a partir do endereço: só letras, números e hífenes. */
export function nomeDoEcra(url) {
  const u = new URL(url);
  const caminho = `${u.hostname}${u.pathname}${u.search}`.replace(/[^a-zA-Z0-9]+/g, '-');
  return caminho.replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '') || 'ecra';
}

/** O que o ecrã tem de errado, numa lista de frases; vazia quando passa. */
export function falhasDoEcra(medida, orcamento) {
  const falhas = [];
  for (const v of medida.axe) falhas.push(`axe ${v.id} (${v.impacto ?? 'sem impacto'}), ${v.nos} elemento(s)`);
  if (medida.paginaDesloca) falhas.push(`a página desloca-se para o lado (${medida.larguraConteudo} px em ${medida.largura} px)`);
  for (const t of medida.tabelasLargas) falhas.push(`tabela ${t.indice} mais larga do que o sítio onde está (${t.tabela} px em ${t.sitio} px)`);
  if (orcamento && medida.lcp !== null && medida.lcp > LCP_MAX_MS) falhas.push(`LCP de ${Math.round(medida.lcp)} ms, acima de ${LCP_MAX_MS} ms`);
  if (orcamento && medida.cls > CLS_MAX) falhas.push(`CLS de ${medida.cls.toFixed(3)}, acima de ${CLS_MAX}`);
  return falhas;
}

// Corre no browser, antes de a página carregar: guarda o LCP, o CLS e as tarefas longas desta carga.
function observarCarga() {
  const m = { lcp: null, cls: 0, tbt: 0 };
  window.__provaEcra = m;
  const observar = (tipo, cada) => {
    try {
      new PerformanceObserver((lista) => lista.getEntries().forEach(cada)).observe({ type: tipo, buffered: true });
    } catch {
      // O browser não mede este tipo: o valor fica como estava.
    }
  };
  observar('largest-contentful-paint', (e) => (m.lcp = e.startTime));
  observar('layout-shift', (e) => {
    if (!e.hadRecentInput) m.cls += e.value;
  });
  observar('longtask', (e) => (m.tbt += Math.max(0, e.duration - 50)));
}

// Corre no browser, depois de carregar: o deslocamento horizontal da página e de cada tabela.
function medirLarguras() {
  const raiz = document.documentElement;
  const tabelasLargas = [];
  document.querySelectorAll('table').forEach((tabela, indice) => {
    const sitio = tabela.parentElement;
    if (!sitio) return;
    const larguraTabela = Math.round(tabela.getBoundingClientRect().width);
    if (larguraTabela > sitio.clientWidth + 1) tabelasLargas.push({ indice: indice + 1, tabela: larguraTabela, sitio: sitio.clientWidth });
  });
  return {
    larguraConteudo: raiz.scrollWidth,
    paginaDesloca: raiz.scrollWidth > raiz.clientWidth + 1,
    tabelasLargas,
    carga: window.__provaEcra ?? { lcp: null, cls: 0, tbt: 0 },
  };
}

async function provar(opcoes) {
  const doProjeto = createRequire(join(process.cwd(), 'package.json'));
  let chromium;
  let caminhoAxe;
  try {
    ({ chromium } = doProjeto('playwright'));
    caminhoAxe = doProjeto.resolve('axe-core/axe.min.js');
  } catch {
    console.error('Este projeto não tem `playwright` e `axe-core`. Instala-os aqui: npm i -D playwright axe-core && npx playwright install chromium');
    process.exit(2);
  }

  const pastaSaida = resolve(opcoes.saida);
  mkdirSync(pastaSaida, { recursive: true });
  const browser = await chromium.launch();
  const ecras = [];
  try {
    for (const url of opcoes.urls) {
      for (const largura of opcoes.larguras) {
        for (const tema of opcoes.temas) {
          const contexto = await browser.newContext({
            viewport: { width: largura, height: 900 },
            colorScheme: tema === 'escuro' ? 'dark' : 'light',
            ...(opcoes.sessao ? { storageState: resolve(opcoes.sessao) } : {}),
          });
          const pagina = await contexto.newPage();
          await pagina.addInitScript(observarCarga);
          await pagina.goto(url, { waitUntil: 'load' });
          if (opcoes.esperar) await pagina.waitForSelector(opcoes.esperar);
          await pagina.waitForLoadState('networkidle').catch(() => {});
          await pagina.addScriptTag({ path: caminhoAxe });
          const axe = await pagina.evaluate(
            (etiquetas) => window.axe.run(document, { runOnly: { type: 'tag', values: etiquetas } }),
            ETIQUETAS_WCAG,
          );
          const larguras = await pagina.evaluate(medirLarguras);
          const captura = `${nomeDoEcra(url)}-${largura}-${tema}.png`;
          await pagina.screenshot({ path: join(pastaSaida, captura), fullPage: true });
          await contexto.close();

          const medida = {
            url,
            largura,
            tema,
            captura,
            axe: axe.violations.map((v) => ({ id: v.id, impacto: v.impact, nos: v.nodes.length, ajuda: v.helpUrl })),
            larguraConteudo: larguras.larguraConteudo,
            paginaDesloca: larguras.paginaDesloca,
            tabelasLargas: larguras.tabelasLargas,
            lcp: larguras.carga.lcp,
            cls: larguras.carga.cls,
            tbt: larguras.carga.tbt,
          };
          medida.falhas = falhasDoEcra(medida, opcoes.orcamento);
          ecras.push(medida);
        }
      }
    }
  } finally {
    await browser.close();
  }

  writeFileSync(join(pastaSaida, 'resultado.json'), JSON.stringify({ ecras }, null, 2) + '\n');
  for (const e of ecras) {
    const lcp = e.lcp === null ? 'sem LCP' : `LCP ${Math.round(e.lcp)} ms`;
    console.log(`${e.falhas.length ? 'falha' : 'passa'}  ${e.url}  ${e.largura} px  ${e.tema}  ${lcp}, CLS ${e.cls.toFixed(3)}, TBT ${Math.round(e.tbt)} ms`);
    for (const f of e.falhas) console.log(`       ${f}`);
  }
  const comFalhas = ecras.filter((e) => e.falhas.length).length;
  console.log(`${ecras.length} verificações, ${comFalhas} com falhas. Capturas e resultado.json em ${pastaSaida}`);
  console.log('O LCP, o CLS e o TBT são medidas de laboratório, de uma só carga; o INP só se mede com utilizadores reais.');
  return comFalhas ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  let opcoes;
  try {
    opcoes = lerArgumentos(process.argv.slice(2));
  } catch (erro) {
    uso(erro.message);
  }
  process.exit(await provar(opcoes));
}
