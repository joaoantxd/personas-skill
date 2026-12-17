// Utilitários comuns das telas do visor.
window.Visor = {
  cores: ['#2457d6', '#d9480f', '#146c43', '#a16207', '#7c3aed'], // azul, laranja, verde, ocre, roxo
  blocos: {}, // pasta do bloco -> nome; vem do _blocos.json do domínio (api/estado e api/config)
  nomeBloco(b) { return this.blocos[b] || b; },
  esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); },
  num(n) { return n == null ? '–' : (window.PainelLang === 'en' ? String(n) : String(n).replace('.', ',')); },
  cor(v, vars) { return this.cores[Math.max(0, vars.indexOf(v)) % this.cores.length]; },
  // primeira escolha de uma resposta (null em empate)
  primeira(votos) {
    const e = Object.entries(votos).sort((a, b) => b[1] - a[1]);
    return e.length && (e.length === 1 || e[0][1] !== e[1][1]) ? e[0][0] : null;
  },
  // texto do mediador/revisor: sempre escapado antes; títulos "#", **negrito**, listas e quebras de linha
  md(t) {
    return this.esc(t).replace(/^#{1,4}\s*(.+)$/gm, '<b class="tit">$1</b>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/^\s*[-*]\s+/gm, '• ').replace(/\n/g, '<br>');
  },
  cabecalho(pagina, sub) {
    const el = document.getElementById('topo');
    el.className = 'topo';
    el.innerHTML = `<h1>Painel de personas</h1><span class="sub" id="sub">${this.esc(sub || '')}</span><nav><a href="/" class="${pagina === 'acompanhar' ? 'on' : ''}">Acompanhar</a><a href="/config" class="${pagina === 'config' ? 'on' : ''}">Configurar</a></nav>`;
  },
  // alterações no servidor: cabeçalho próprio exigido pelo visor
  async enviar(metodo, url, corpo) {
    const r = await fetch(url, { method: metodo, headers: { 'X-Painel': '1', 'Content-Type': 'application/json' }, body: corpo ? JSON.stringify(corpo) : undefined });
    const j = await r.json();
    if (!r.ok) throw new Error(j.erro || 'erro ' + r.status);
    return j;
  },
  iniciar(render, ms = 1500) {
    const volta = async () => {
      try { { const e = await (await fetch('/api/estado')).json(); Object.assign(this.blocos, e.nomesBlocos || {}); render(e); } } catch { document.title = 'Visor parado'; }
    };
    volta(); setInterval(volta, ms);
  },
};
