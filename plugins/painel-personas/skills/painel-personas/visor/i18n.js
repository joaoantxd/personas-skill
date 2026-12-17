// Idioma da tela do visor: detecta pelo navegador (en* = inglês; o resto fica em português) e traduz os textos fixos.
// Troca manual: botão PT | EN no topo (guarda a escolha) ou ?lang=en na URL.
// O conteúdo das personas, dos revisores e do mediador não é traduzido aqui: vem no idioma em que o painel foi rodado.
(() => {
  const doUrl = new URLSearchParams(location.search).get('lang');
  let guardado = null;
  try { guardado = localStorage.getItem('painel-lang'); } catch {}
  const pref = (doUrl || guardado || navigator.language || 'pt').toLowerCase();
  const LANG = pref.startsWith('en') ? 'en' : 'pt';
  window.PainelLang = LANG;
  document.documentElement.lang = LANG === 'en' ? 'en' : 'pt-BR';
  if (LANG !== 'en') { window.addEventListener('DOMContentLoaded', botao); return; }

  const X = {
    'Painel de personas': 'Persona panel',
    'Painel de personas · Acompanhar': 'Persona panel · Follow',
    'Painel de personas · Configurar': 'Persona panel · Settings',
    'Acompanhar': 'Follow', 'Configurar': 'Settings',
    // Acompanhar
    'Decisão pronta.': 'Decision ready.', 'Ir para a decisão ↓': 'Go to the decision ↓',
    'Rodada': 'Round', 'Encerrar o visor': 'Shut down the viewer',
    'Encerrar o visor? A tela de configuração também sai do ar até o próximo painel.': 'Shut down the viewer? The settings screen also goes offline until the next panel.',
    'Visor encerrado. Ele liga de novo sozinho quando o Claude rodar um painel.': 'Viewer shut down. It starts again on its own when Claude runs a panel.',
    'cada persona sozinha': 'each persona on its own',
    'depois de ler as reações das outras': 'after reading the others\' reactions',
    'só quem discordou da maioria respondeu: a nota não representa o painel inteiro': 'only those who disagreed with the majority answered: the score does not represent the whole panel',
    'Rodadas lado a lado · nota média': 'Rounds side by side · average score', 'Escolhas em 1º': 'First choices',
    'só quem discordou': 'dissenters only', 'Final': 'Final', 'último voto de cada persona': 'last vote of each persona',
    'A média das rodadas é simples.': 'The average of the rounds is simple.',
    'A média das rodadas é simples; a rodada 3 é parcial e puxa a média, por isso o Final é a leitura certa.': 'The average of the rounds is simple; round 3 is partial and pulls the average, so Final is the right reading.',
    'Por grupo · nota média': 'By group · average score',
    'Responderam': 'Answered', 'nenhum painel em andamento': 'no panel in progress',
    'Nenhum painel em andamento.': 'No panel in progress.',
    'Para escolher quem participa, as rodadas e as fichas, abra': 'To choose who takes part, the rounds and the profiles, open',
    'Para acompanhar um painel, peça ao Claude para rodá-lo.': 'To follow a panel, ask Claude to run it.',
    'Aguardando as personas começarem a responder…': 'Waiting for the personas to start answering…',
    'Ler a resposta inteira': 'Read the full answer', 'Resumo do mediador': 'Mediator summary',
    'Decisão do painel': 'Panel decision', 'Sem decisão': 'No decision',
    'O mediador não apontou uma decisão. O painel não está concluído: peça ao mediador a decisão recomendada.': 'The mediator did not give a decision. The panel is not finished: ask the mediator for the recommended decision.',
    // Configurar
    'Salvar': 'Save', 'Você mudou coisas e ainda não clicou em Salvar. Sair e perder essas mudanças?': 'You changed things and have not clicked Save yet. Leave and lose these changes?',
    '← Voltar ao início': '← Back to start', 'O que você quer ajustar?': 'What do you want to adjust?',
    'As escolhas valem para o próximo painel que o Claude rodar.': 'Your choices apply to the next panel Claude runs.',
    'O próximo painel vai rodar': 'The next panel will run',
    'Quem participa': 'Who takes part', 'Rápido ou completo': 'Fast or full', 'Editar uma persona': 'Edit a persona',
    'Escolha o painel pronto ou marque as personas e os revisores.': 'Pick a ready-made panel or tick the personas and reviewers.',
    'Quantas rodadas rodar, o limite de agentes e o modelo.': 'How many rounds to run, the agent limit and the model.',
    'Mude o texto de uma ficha ou crie uma persona nova.': 'Change the text of a profile or create a new persona.',
    'A IA escolhe (recomendado)': 'The AI chooses (recommended)', 'pela decisão que você trouxer': 'based on the decision you bring',
    'Eu escolho': 'I choose', 'uma lista fixa, marcada por mim': 'a fixed list, ticked by me',
    'Revisores': 'Reviewers', '(vetam; não entram na média)': '(they veto; not in the average)',
    'Passo 1: escolha um painel pronto. Passo 2 (opcional): ajuste uma a uma. Depois clique em Salvar.': 'Step 1: pick a ready-made panel. Step 2 (optional): adjust one by one. Then click Save.',
    'Ajustar uma a uma': 'Adjust one by one', 'todos': 'all', 'nenhum': 'none',
    'Nome para guardar este conjunto': 'Name to save this set', 'Guardar como painel pronto': 'Save as a ready-made panel',
    'Excluir o painel atual': 'Delete the current panel', 'Excluir este painel pronto?': 'Delete this ready-made panel?',
    'Escreva um nome para guardar.': 'Type a name to save it.', 'Escolha outro nome.': 'Choose another name.',
    'Guardado. Clique em Salvar.': 'Saved. Click Save.',
    'No teste das capas, as rodadas 2 e 3 não mudaram nenhum voto e gastaram várias vezes mais.': 'In the cover test, rounds 2 and 3 changed no vote and cost several times more.',
    'Recomendado': 'Recommended', 'recomendado': 'recommended',
    'Só a rodada 1: cada persona reage sozinha. Mais barato e quase sempre basta.': 'Round 1 only: each persona reacts on its own. Cheaper and almost always enough.',
    'Completo': 'Full', 'Rápido': 'Fast',
    'Rodada 1, debate entre as personas (2) e réplica de quem discordou (3), depois o mediador. Gasta bem mais.': 'Round 1, debate between the personas (2) and reply from those who disagreed (3), then the mediator. Costs a lot more.',
    'Opções avançadas': 'Advanced options', 'Limite de agentes por painel': 'Agent limit per panel',
    'Modelo das personas': 'Personas\' model', 'Sonnet (padrão)': 'Sonnet (default)', 'Haiku (mais barato)': 'Haiku (cheaper)', 'Opus (mais caro)': 'Opus (more expensive)',
    'Escolha uma persona na lista, mude o texto e clique em Salvar ficha. Suas mudanças ficam só no seu computador; "Voltar ao original" desfaz.': 'Pick a persona from the list, change the text and click Save profile. Your changes stay only on your computer; "Back to original" undoes them.',
    '+ Nova persona': '+ New persona', 'Buscar persona': 'Search persona', 'Nenhuma persona encontrada.': 'No persona found.',
    'Escolha uma persona na lista ao lado.': 'Pick a persona from the list on the side.',
    'original': 'original', 'nova': 'new', 'editada por você': 'edited by you', 'NOVA': 'NEW', 'EDITADA': 'EDITED',
    'Salvar ficha': 'Save profile', 'Voltar ao original': 'Back to original', 'Excluir persona': 'Delete persona',
    'Voltar ao original? Suas mudanças nesta ficha serão perdidas.': 'Back to original? Your changes to this profile will be lost.',
    'Excluir esta persona nova?': 'Delete this new persona?', 'Ficha salva.': 'Profile saved.',
    'código, ex.: dono-padaria-52': 'code, e.g. bakery-owner-52', 'Criar': 'Create', 'cancelar': 'cancel',
    'Código inválido ou já existe.': 'Invalid code or it already exists.', 'Personalizado': 'Custom',
    'Salvo. Vale para o próximo painel.': 'Saved. Applies to the next panel.',
    'média': 'medium', 'alta': 'high', 'baixa': 'low', 'nenhuma': 'none',
    // nomes dos blocos do domínio padrão (marketing-design)
    'Jovens consumidores': 'Young consumers', 'Adultos consumidores': 'Adult consumers',
    '50+ e acessibilidade': '50+ and accessibility', 'Compradores de negócios': 'Business buyers',
    'Especialistas de marketing e design': 'Marketing and design specialists',
    // erros do servidor
    'ficha não encontrada': 'profile not found', 'pedido recusado': 'request refused', 'rota desconhecida': 'unknown route',
    'corpo grande demais': 'body too large', 'JSON inválido': 'invalid JSON',
    'id inválido (use letras minúsculas, números e hífen)': 'invalid id (use lowercase letters, numbers and hyphens)',
    'texto inválido ou grande demais': 'invalid or too large text',
    'só fichas alteradas ou novas podem ser revertidas': 'only edited or new profiles can be reverted',
  };
  const R = [
    [/^Opção (\S+)$/, (m) => `Option ${m[1]}`],
    [/^Rodada (\d+)$/, (m) => `Round ${m[1]}`],
    [/^Média das (\d+) rodadas$/, (m) => `Average of ${m[1]} rounds`],
    [/^de (\d+)$/, (m) => `of ${m[1]}`],
    [/^(\d+) escolhas em 1º$/, (m) => `${m[1]} first ${m[1] === '1' ? 'choice' : 'choices'}`],
    [/^(\d+) personas \+ (\d+) revisores( = (\d+) agentes)?$/, (m) => `${m[1]} personas + ${m[2]} reviewers${m[4] ? ` = ${m[4]} agents` : ''}`],
    [/^até (\d+) personas \+ (\d+) revisores$/, (m) => `up to ${m[1]} personas + ${m[2]} reviewers`],
    [/^[aA] IA escolhe até (\d+) personas \+ (\d+) revisores( \(limite (\d+)\))?$/, (m) => `The AI chooses up to ${m[1]} personas + ${m[2]} reviewers${m[4] ? ` (limit ${m[4]})` : ''}`],
    [/^modo rápido \(só a rodada 1\)$/, () => 'fast mode (round 1 only)'],
    [/^modo completo \(3 rodadas\)$/, () => 'full mode (3 rounds)'],
    [/^limite (\d+)$/, (m) => `limit ${m[1]}`],
    [/^(\d+) suas$/, (m) => `${m[1]} yours`],
    [/^(\d+) fichas$/, (m) => `${m[1]} profiles`],
    [/^(\d+) personas$/, (m) => `${m[1]} personas`],
    [/^aderência (.*)$/, (m) => `fit: ${X[m[1]] || m[1]}`],
    [/^A IA lê a decisão, consulta as (\d+) fichas e escolhe sozinha quais públicos e especialistas entram \(até (\d+) personas \+ (\d+) revisores\)\. Ela diz quem escolheu antes de rodar\. Para travar uma lista, escolha "Eu escolho"\.$/, (m) => `The AI reads the decision, checks the ${m[1]} profiles and chooses on its own which audiences and specialists join (up to ${m[2]} personas + ${m[3]} reviewers). It tells you who it picked before running. To lock a list, choose "I choose".`],
    [/^Você ajustou a escolha: será guardada como "Personalizado" ao salvar\.$/, () => 'You adjusted the choice: it will be saved as "Custom" when you save.'],
    [/^bloco inexistente: (.*)$/, (m) => `unknown block: ${m[1]}`],
    [/^o campo "id:" do cabeçalho precisa ser (.*)$/, (m) => `the header field "id:" must be ${m[1]}`],
    [/^o campo "bloco:" precisa ser (.*)$/, (m) => `the field "bloco:" must be ${m[1]}`],
  ];
  Object.assign(X, {
    'revisor marca e legal': 'brand and legal reviewer', 'revisor acessibilidade': 'accessibility reviewer',
    'na frente': 'leading', 'nota média final': 'final average score', 'A IA escolhe': 'The AI chooses',
    'reproduzindo': 'replaying', 'concluído': 'finished', 'em andamento': 'in progress',
    'Parecer do revisor': 'Reviewer opinion', 'Donos e compradores B2B': 'B2B owners and buyers',
    'Essencial (~18)': 'Essential (~18)', 'Equilibrado (~27)': 'Balanced (~27)', 'Completo (todas, 36)': 'Full (all 36)', 'Padrão': 'Default',
  });

  const um = (t) => X[t] ?? R.map(([re, f]) => { const m = re.exec(t); return m && f(m); }).find(Boolean);
  function trad(s) {
    const t = s.trim();
    if (!t) return s;
    let d = um(t);
    if (d == null && t.includes(' · ')) { // "a · b · c": traduz cada trecho
      const ps = t.split(' · '), tr = ps.map((p) => um(p));
      if (tr.some((x) => x != null)) d = ps.map((p, k) => tr[k] ?? p).join(' · ');
    }
    return d == null ? s : s.replace(t, () => d);
  }
  // nós de texto e atributos; roda de novo a cada mudança do DOM (as telas se redesenham)
  const ATTR = ['placeholder', 'title', 'aria-label'];
  function varre(raiz) {
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      const p = n.parentNode;
      if (p && /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)) continue;
      if (p && p.closest && p.closest('[data-sem-trad]')) continue;
      const v = trad(n.nodeValue);
      if (v !== n.nodeValue) n.nodeValue = v;
    }
    if (raiz.querySelectorAll) raiz.querySelectorAll(ATTR.map((a) => `[${a}]`).join(',')).forEach((el) => ATTR.forEach((a) => { if (el.hasAttribute(a)) { const v = trad(el.getAttribute(a)); if (v !== el.getAttribute(a)) el.setAttribute(a, v); } }));
  }
  const _a = window.alert, _c = window.confirm;
  window.alert = (m) => _a(trad(String(m)));
  window.confirm = (m) => _c(trad(String(m)));
  // o texto de um <option>/<summary> etc. também passa pelo varre; o título da aba é traduzido à parte
  let ocupado = false;
  const obs = new MutationObserver(() => {
    if (ocupado) return;
    ocupado = true;
    queueMicrotask(() => { obs.disconnect(); varre(document.body); document.title = trad(document.title); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); ocupado = false; });
  });
  window.addEventListener('DOMContentLoaded', () => {
    varre(document.body); document.title = trad(document.title);
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    botao();
  });

})();

function botao() {
  const nav = document.querySelector('nav');
  if (!nav || document.getElementById('lang-sw')) return;
  const b = document.createElement('a');
  b.id = 'lang-sw'; b.href = '#'; b.setAttribute('data-sem-trad', '1'); b.style.cssText = 'margin-left:8px;opacity:.75';
  b.textContent = window.PainelLang === 'en' ? 'PT' : 'EN';
  b.title = window.PainelLang === 'en' ? 'Português' : 'English';
  b.onclick = (e) => { e.preventDefault(); try { localStorage.setItem('painel-lang', window.PainelLang === 'en' ? 'pt' : 'en'); } catch {} location.reload(); };
  nav.appendChild(b);
}
