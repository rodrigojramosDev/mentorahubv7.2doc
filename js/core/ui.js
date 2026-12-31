// SPDX-License-Identifier: MIT
// Casca comum: configuração white-label, navegação, glossário e offline. Nunca usa innerHTML.
export const raiz = new URL('../../', import.meta.url);
export const url = (caminho) => new URL(caminho, raiz).href;

export async function dados(caminho) {
  const r = await fetch(url(caminho), { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${caminho}: HTTP ${r.status}`);
  return r.json();
}

export function el(tag, atributos = {}, ...filhos) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(atributos)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...filhos.flat().filter((f) => f !== undefined && f !== null && f !== false).map((f) => (f instanceof Node ? f : String(f))));
  return n;
}

/** Só permite links https ou caminhos do próprio site. */
export function linkSeguro(href) {
  try {
    const u = new URL(href, raiz);
    return u.protocol === 'https:' || u.origin === raiz.origin ? u.href : null;
  } catch { return null; }
}

export const externo = (texto, href, classe) => {
  const h = linkSeguro(href);
  return h ? el('a', { href: h, class: classe, target: '_blank', rel: 'noopener noreferrer' }, texto) : null;
};

export async function copiar(botao, texto) {
  const original = botao.textContent;
  try { await navigator.clipboard.writeText(texto); botao.textContent = 'Copiado ✓'; }
  catch { botao.textContent = 'Selecione e copie o texto'; }
  setTimeout(() => { botao.textContent = original; }, 2500);
}

let glossario = [];
function fecharPop() { document.querySelector('.pop')?.remove(); }

/** Transforma a primeira ocorrência de cada sigla em botão com explicação. */
export function glossar(alvo) {
  for (const t of glossario) {
    const re = new RegExp(`(?<![\\wÀ-ú-])${t.termo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\wÀ-ú])`);
    const w = document.createTreeWalker(alvo, NodeFilter.SHOW_TEXT);
    for (let no = w.nextNode(); no; no = w.nextNode()) {
      if (no.parentElement.closest('a,button,summary,label,option,h1,textarea,.recibo')) continue;
      const m = re.exec(no.data);
      if (!m) continue;
      const resto = no.splitText(m.index);
      resto.splitText(m[0].length);
      resto.replaceWith(el('button', {
        type: 'button', class: 'termo', 'aria-label': `${m[0]}: ver explicação`,
        onclick: () => { fecharPop(); document.body.append(el('div', { class: 'pop', role: 'status' }, el('strong', {}, t.termo + ': '), t.explicacao, ' ', el('button', { type: 'button', class: 'btn', onclick: fecharPop }, 'Fechar'))); }
      }, m[0]));
      break;
    }
  }
}

const ROTULOS = {
  gridmaster: 'GridMaster',
  trilhas: 'Trilhas',
  mutiroes: 'Mutirões',
  acs: 'ACS+',
  devocional: 'Palavra & Fé',
  biblioteca: 'Biblioteca'
};

export async function iniciar(pagina) {
  const config = await dados('config/site.config.json');
  const pacote = await dados(`config/packs/${config.site.standardsPack}.json`);
  glossario = (await dados('data/glossario.json')).termos;
  document.documentElement.lang = config.site.locale;
  for (const [k, v] of Object.entries(config.theme || {})) document.documentElement.style.setProperty(`--${k}`, v);
  document.title = pagina === 'portal' ? `${config.site.name} | ${config.site.polo}` : `${ROTULOS[pagina]} | ${config.site.name}`;

  const topo = document.querySelector('header.topo .wrap');
  const nav = el('nav', { id: 'nav-principal', class: 'row nav-principal', 'aria-label': 'Navegação principal' },
    Object.entries(ROTULOS)
      .filter(([k]) => config.modules[k])
      .map(([k, r]) => el('a', { href: url(config.routes[k]), 'aria-current': k === pagina ? 'page' : null }, r))
  );

  const toggleMenu = el('button', {
    type: 'button',
    class: 'nav-toggle',
    'aria-expanded': 'false',
    'aria-controls': 'nav-principal',
    'aria-label': 'Abrir menu de navegação',
    onclick: () => {
      const aberto = nav.classList.toggle('is-open');
      toggleMenu.setAttribute('aria-expanded', String(aberto));
      toggleMenu.setAttribute('aria-label', aberto ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    }
  }, '☰');

  const fecharMenu = () => {
    nav.classList.remove('is-open');
    toggleMenu.setAttribute('aria-expanded', 'false');
    toggleMenu.setAttribute('aria-label', 'Abrir menu de navegação');
  };

  topo.replaceChildren(
    el('a', { class: 'marca', href: url('') }, config.site.name),
    toggleMenu,
    nav
  );

  document.querySelector('footer .wrap').replaceChildren(
    el('p', {}, `${config.site.name} · ${config.site.polo} · ${config.site.city}`),
    el('p', {}, pacote.aviso),
    el('p', {}, el('a', { href: url('biblioteca/#privacidade') }, 'Privacidade e Legal'), ' · ', externo('Código aberto no GitHub', config.links.githubRepo))
  );
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      fecharPop();
      fecharMenu();
    }
  });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(url('sw.js')).catch(() => {});

  if (pagina !== 'portal' && !config.modules[pagina]) {
    document.querySelector('main').replaceChildren(el('section', { class: 'wrap' }, el('h1', {}, 'Módulo desativado neste polo'), el('p', {}, el('a', { href: url('') }, 'Voltar ao início'))));
    return null;
  }
  return { config, pacote };
}

export function falha(erro) {
  console.error(erro);
  document.querySelector('main').append(el('p', { class: 'wrap aviso', role: 'alert' }, 'Não foi possível carregar o conteúdo. Verifique a conexão e recarregue a página.'));
}
