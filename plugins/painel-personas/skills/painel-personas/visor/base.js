// Utilitários comuns das telas do visor.
window.Visor = {
  cores: ['#5aa9ff', '#ff8a5c', '#3ddc97', '#ffd166', '#c792ea'],
  blocos: { empresarios: 'Empresários', 'autonomos-e-mei': 'Autônomos e MEI', jovens: 'Jovens', 'publico-geral': 'Público geral', profissionais: 'Profissionais' },
  nomeBloco(b) { return this.blocos[b] || b; },
  esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); },
  num(n) { return n == null ? '–' : String(n).replace('.', ','); },
  cor(v, vars) { return this.cores[Math.max(0, vars.indexOf(v)) % this.cores.length]; },
  // primeira escolha de uma resposta (null em empate)
  primeira(votos) {
    const e = Object.entries(votos).sort((a, b) => b[1] - a[1]);
    return e.length && (e.length === 1 || e[0][1] !== e[1][1]) ? e[0][0] : null;
  },
  // texto do mediador/revisor: **negrito** e quebras de linha, sempre escapado antes
  md(t) { return this.esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); },
  iniciar(render, ms = 1500) {
    const volta = async () => {
      try { render(await (await fetch('/api/estado')).json()); } catch { document.title = 'Visor parado'; }
    };
    volta(); setInterval(volta, ms);
  },
};
