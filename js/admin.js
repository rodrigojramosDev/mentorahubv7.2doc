// SPDX-License-Identifier: MIT
const $ = id => document.getElementById(id);
const showMsg = (id, text) => {
  const el = $(id);
  el.textContent = text;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 4000);
};
const downloadJSON = (obj, filename) => {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
};

// Abas
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    $('panel-' + btn.dataset.tab).classList.add('active');
  });
});

// === ABA 0: CONFIG / MÓDULOS ===
const MOD_META = {
  gridmaster: ['GridMaster', 'Bancada viva, simulador solar e missões com recibo.'],
  mutiroes: ['Mutirões', 'Orçamento aberto, metas e voluntariado comunitário.'],
  trilhas: ['Trilhas Técnicas', 'Legislação/Normas, RECON Light e Orçamentos (Edificações e Renováveis).'],
  acs: ['ACS+', 'Oito protocolos de apoio ao Agente Comunitário de Saúde.'],
  biblioteca: ['Biblioteca & Glossário', 'Documentação, privacidade (LGPD) e termos técnicos.'],
  devocional: ['Palavra & Fé', 'App devocional offline com textos bíblicos.']
};

let cfgData = {
  version: "1.0.0",
  site: { name: "MentoraHub", tagline: "", description: "", polo: "", city: "", locale: "pt-BR", standardsPack: "pt-BR-abnt-nr", schemaVersion: "1.0.0" },
  theme: { navy: "#0B1220", "navy-deep": "#0B1220", accent: "#F59E0B", "accent-ink": "#92400E" },
  links: { githubRepo: "", inscricao: "", comunidade: "" },
  routes: { gridmaster: "gridmaster/", trilhas: "trilhas/", mutiroes: "mutiroes/", acs: "acs/", biblioteca: "biblioteca/", devocional: "palavra-e-fe/" },
  modules: { gridmaster: true, trilhas: true, mutiroes: true, acs: true, biblioteca: true, devocional: true },
  compliance: { zeroPII: true },
  institucional: { frentes: [], oracaoTitulo: "Oração", oracao: [] }
};

function renderConfig() {
  const wrap = $('cfg-modules');
  wrap.innerHTML = '';
  Object.entries(MOD_META).forEach(([key, [title, desc]]) => {
    const on = !!(cfgData.modules && cfgData.modules[key]);
    const card = document.createElement('div');
    card.className = 'toggle-card' + (on ? '' : ' off');
    card.innerHTML = `
      <div><h3>${title}</h3><p>${desc}</p></div>
      <label class="switch" aria-label="Ativar ${title}">
        <input type="checkbox" ${on ? 'checked' : ''} data-mod="${key}">
        <span class="slider"></span>
      </label>`;
    card.querySelector('input').addEventListener('change', (e) => {
      cfgData.modules[key] = e.target.checked;
      card.classList.toggle('off', !e.target.checked);
    });
    wrap.appendChild(card);
  });
  $('cfg-name').value = cfgData.site?.name || '';
  $('cfg-polo').value = cfgData.site?.polo || '';
  $('cfg-city').value = cfgData.site?.city || '';
  $('cfg-locale').value = cfgData.site?.locale || 'pt-BR';
  $('cfg-tagline').value = cfgData.site?.tagline || '';
  $('cfg-desc').value = cfgData.site?.description || '';
  $('cfg-github').value = cfgData.links?.githubRepo || '';
  $('cfg-inscricao').value = cfgData.links?.inscricao || '';
  $('cfg-comunidade').value = cfgData.links?.comunidade || '';
  $('cfg-navy').value = cfgData.theme?.navy || '#0B1220';
  $('cfg-navy-deep').value = cfgData.theme?.['navy-deep'] || '#0B1220';
  $('cfg-accent').value = cfgData.theme?.accent || '#F59E0B';
}

function syncConfigFromForm() {
  cfgData.site.name = $('cfg-name').value.trim();
  cfgData.site.polo = $('cfg-polo').value.trim();
  cfgData.site.city = $('cfg-city').value.trim();
  cfgData.site.locale = $('cfg-locale').value.trim() || 'pt-BR';
  cfgData.site.tagline = $('cfg-tagline').value.trim();
  cfgData.site.description = $('cfg-desc').value.trim();
  cfgData.links.githubRepo = $('cfg-github').value.trim();
  cfgData.links.inscricao = $('cfg-inscricao').value.trim();
  cfgData.links.comunidade = $('cfg-comunidade').value.trim();
  cfgData.theme.navy = $('cfg-navy').value;
  cfgData.theme['navy-deep'] = $('cfg-navy-deep').value;
  cfgData.theme.accent = $('cfg-accent').value;
}

$('btn-load-cfg-auto').addEventListener('click', async () => {
  try {
    const r = await fetch('config/site.config.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error();
    cfgData = await r.json();
    renderConfig();
    showMsg('msg-cfg', 'site.config.json carregado do site.');
  } catch {
    showMsg('msg-cfg', 'Não foi possível carregar automaticamente. Use "Abrir site.config.json".');
  }
});
$('file-cfg').addEventListener('change', (e) => {
  const f = e.target.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try { cfgData = JSON.parse(rd.result); renderConfig(); showMsg('msg-cfg', 'Arquivo carregado.'); }
    catch { showMsg('msg-cfg', 'JSON inválido.'); }
  };
  rd.readAsText(f);
});
$('btn-download-cfg').addEventListener('click', () => {
  syncConfigFromForm();
  downloadJSON(cfgData, 'site.config.json');
  showMsg('msg-cfg', 'site.config.json baixado! Suba na pasta config/ do GitHub.');
});

// === ABA 1: TRANSPARÊNCIA & DOAÇÕES ===
let transpData = {
  version: "1.0.0",
  indicadores: [
    { id: "TR-D1", valor: 0, unidade: "kg", label: "Alimentos arrecadados" },
    { id: "TR-D2", valor: 0, unidade: "peças", label: "Roupas arrecadadas" },
    { id: "TR-D3", valor: 0, unidade: "exemplares", label: "Livros arrecadados" },
    { id: "TR-D4", valor: 0, unidade: "itens", label: "Medicamentos arrecadados" },
    { id: "TR-M1", valor: 0, unidade: "R$", label: "Custo de infraestrutura do ecossistema" },
    { id: "TR-M2", valor: 0, unidade: "registros", label: "Dados pessoais armazenados nos JSONs públicos" }
  ],
  periodicidade: "Indicadores conferidos a cada publicação",
  ultima_atualizacao: new Date().toISOString().slice(0, 10),
  depoimentos: []
};

function renderTransp() {
  $('tr-data').value = transpData.ultima_atualizacao || '';
  $('tr-period').value = transpData.periodicidade || '';
  const wrap = $('tr-indicadores');
  wrap.innerHTML = '';
  (transpData.indicadores || []).forEach((ind, idx) => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.innerHTML = `
      <div class="item-header">
        <strong>Indicador ${idx + 1} (${ind.id || 'SEM-ID'})</strong>
        <button type="button" class="btn btn-danger" data-del="${idx}">Remover</button>
      </div>
      <div class="grid-3">
        <div class="field"><label>ID</label><input type="text" value="${ind.id || ''}" data-k="id" data-i="${idx}"></div>
        <div class="field"><label>Valor</label><input type="number" step="any" value="${ind.valor ?? 0}" data-k="valor" data-i="${idx}"></div>
        <div class="field"><label>Unidade</label><input type="text" value="${ind.unidade || ''}" placeholder="kg, peças, R$..." data-k="unidade" data-i="${idx}"></div>
      </div>
      <div class="field"><label>Rótulo (Label exibido no card)</label><input type="text" value="${ind.label || ''}" data-k="label" data-i="${idx}"></div>`;
    card.querySelector('[data-del]').addEventListener('click', () => {
      transpData.indicadores.splice(idx, 1);
      renderTransp();
    });
    card.querySelectorAll('input').forEach(inp => {
      inp.addEventListener('input', () => {
        const k = inp.dataset.k;
        transpData.indicadores[idx][k] = k === 'valor' ? Number(inp.value) : inp.value;
      });
    });
    wrap.appendChild(card);
  });
}

$('btn-add-ind').addEventListener('click', () => {
  transpData.indicadores = transpData.indicadores || [];
  transpData.indicadores.push({ id: `TR-N${transpData.indicadores.length + 1}`, valor: 0, unidade: 'itens', label: 'Novo item de doação' });
  renderTransp();
});
$('btn-load-transp-auto').addEventListener('click', async () => {
  try {
    const r = await fetch('data/transparencia.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error();
    transpData = await r.json();
    renderTransp();
    showMsg('msg-transp', 'transparencia.json carregado do site.');
  } catch {
    showMsg('msg-transp', 'Não foi possível carregar automaticamente. Use "Abrir transparencia.json".');
  }
});
$('file-transp').addEventListener('change', (e) => {
  const f = e.target.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try { transpData = JSON.parse(rd.result); renderTransp(); showMsg('msg-transp', 'Arquivo carregado.'); }
    catch { showMsg('msg-transp', 'JSON inválido.'); }
  };
  rd.readAsText(f);
});
$('btn-download-transp').addEventListener('click', () => {
  transpData.ultima_atualizacao = $('tr-data').value;
  transpData.periodicidade = $('tr-period').value;
  downloadJSON(transpData, 'transparencia.json');
  showMsg('msg-transp', 'transparencia.json baixado! Suba na pasta data/ do GitHub.');
});

// === ABAS 2 & 3: COMUNIDADE ===
let comData = { professores: [], alunos: [] };
function renderComList(kind, wrapId) {
  const wrap = $(wrapId);
  wrap.innerHTML = '';
  (comData[kind] || []).forEach((p, idx) => {
    const card = document.createElement('div');
    card.className = 'item-card' + (p.status === 'ativo' ? '' : ' pendente');
    card.innerHTML = `
      <div class="item-header">
        <strong>${p.nome || 'Sem nome'}</strong>
        <button type="button" class="btn btn-danger" data-del="${idx}">Remover</button>
      </div>
      <div class="grid-2">
        <div class="field"><label>Nome</label><input type="text" value="${p.nome || ''}" data-k="nome"></div>
        <div class="field"><label>Papel / Curso</label><input type="text" value="${p.papel || ''}" data-k="papel"></div>
        <div class="field"><label>LinkedIn (opcional)</label><input type="url" value="${p.linkedin || ''}" data-k="linkedin"></div>
        <div class="field"><label>Status</label>
          <select data-k="status">
            <option value="ativo" ${p.status === 'ativo' ? 'selected' : ''}>ativo</option>
            <option value="pendente" ${p.status !== 'ativo' ? 'selected' : ''}>pendente</option>
          </select>
        </div>
      </div>
      <div class="field"><label>Frase / Depoimento</label><textarea data-k="frase">${p.frase || ''}</textarea></div>`;
    card.querySelector('[data-del]').addEventListener('click', () => {
      comData[kind].splice(idx, 1);
      renderComList(kind, wrapId);
    });
    card.querySelectorAll('input, textarea, select').forEach(inp => {
      inp.addEventListener('input', () => { comData[kind][idx][inp.dataset.k] = inp.value; });
      inp.addEventListener('change', () => {
        comData[kind][idx][inp.dataset.k] = inp.value;
        if (inp.dataset.k === 'status') card.classList.toggle('pendente', inp.value !== 'ativo');
      });
    });
    wrap.appendChild(card);
  });
}
const renderCom = () => { renderComList('professores', 'lista-professores'); renderComList('alunos', 'lista-alunos'); };
$('btn-add-prof').addEventListener('click', () => { comData.professores.push({ nome: '', papel: '', frase: '', linkedin: '', status: 'pendente' }); renderCom(); });
$('btn-add-aluno').addEventListener('click', () => { comData.alunos.push({ nome: '', papel: '', frase: '', linkedin: '', status: 'pendente' }); renderCom(); });
$('btn-load-com-auto').addEventListener('click', async () => {
  try {
    const r = await fetch('data/comunidade.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error();
    comData = await r.json();
    renderCom();
    showMsg('msg-prof', 'comunidade.json carregado do site.');
  } catch {
    showMsg('msg-prof', 'Não foi possível carregar automaticamente. Use "Abrir comunidade.json".');
  }
});
$('file-com').addEventListener('change', (e) => {
  const f = e.target.files[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    try { comData = JSON.parse(rd.result); renderCom(); showMsg('msg-prof', 'Arquivo carregado.'); }
    catch { showMsg('msg-prof', 'JSON inválido.'); }
  };
  rd.readAsText(f);
});
const dlCom = () => { downloadJSON(comData, 'comunidade.json'); showMsg('msg-prof', 'comunidade.json baixado!'); showMsg('msg-aluno', 'comunidade.json baixado!'); };
$('btn-download-com').addEventListener('click', dlCom);
$('btn-download-com-2').addEventListener('click', dlCom);

// Init
renderConfig();
renderTransp();
renderCom();
