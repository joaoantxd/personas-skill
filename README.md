<div align="center">

# 🎭 Personas Skill: AI persona panel and synthetic focus group for Claude Code

**A panel of fictional personas that reacts to your ideas, debates among themselves and hands you a decision.**

The `painel-personas` skill (a Claude Code plugin) is a **synthetic focus group** and multi-agent **persona panel** for marketing, design and UX: it helps you choose between campaigns, logos, layouts, captions, offers and copy **before** you publish, like an AI-powered A/B test with 36 simulated users. Use it for **market research**, **copywriting** and ad-copy testing, **conversion optimization** ideas, **UX research** and **user research** without recruiting a panel, as an AI marketing tool that runs inside Claude Code.

![Plugin](https://img.shields.io/badge/Claude%20Code-plugin-D97757?style=flat-square)
![Domain](https://img.shields.io/badge/domain-marketing%20%26%20design-2457D6?style=flat-square)
![Personas](https://img.shields.io/badge/personas-36%20%2B%202%20reviewers-146C43?style=flat-square)
![Node](https://img.shields.io/badge/Node.js-no%20dependencies-5FA04E?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)
![Viewer](https://img.shields.io/badge/viewer-localhost-7C3AED?style=flat-square)

[Português](README.pt-BR.md) · **English**

</div>

---

> [!NOTE]
> The personas, the instructions Claude follows and the screens are written in **Brazilian Portuguese**, and the panel answers in Portuguese. File names, folders and command flags (`dominios/`, `_modelo-ficha.md`, `--listar`, `aderencia`...) are also in Portuguese, so the commands below use the real names.

## What it is

You bring **two or more options** (three captions, five logos, four video openings) and Claude assembles a panel of fictional people: consumers of many profiles, people with low vision or color blindness, business buyers and marketing and design specialists. Each one reacts **alone**, then reads the others' reactions, may change their mind and pick the **parts they liked most from each option**. At the end a mediator hands you **one decision**, with concrete adjustments and what is still left to check against real data.

> [!IMPORTANT]
> The panel produces **hypotheses**, not proof. All personas are the same AI model, so the voices are not truly independent and the debate tends to drift toward consensus. Confirm with real data: platform metrics, sales, conversations with customers.

## How it works

```mermaid
flowchart LR
    A[You bring the decision<br/>and the options] --> B[The AI picks who<br/>joins the panel]
    B --> C[Round 1<br/>each persona reacts<br/>alone]
    C --> D{Converged?<br/>70% share the same 1st choice<br/>and lead by 8 points}
    D -- yes --> F
    D -- no --> E[Round 2: anonymous debate<br/>Round 3: only the dissenters]
    E --> F[Mediator<br/>never votes]
    F --> G[Recommended decision<br/>+ reviewer vetoes]
```

1. **Round 1 (fast mode, the default).** One agent per persona reacts in isolation, with the options shuffled. It gives a probability of acting for each option and says which part it liked.
2. **Round 2 (optional).** Each persona reads the others' **anonymous** reactions and keeps or changes their vote, saying why.
3. **Round 3 (only if it did not converge).** Only those who disagree answer again, on the points of disagreement.
4. **Mediator.** A separate agent that never votes summarizes the consensus, the conflicts by group and what the debate changed.
5. **Reviewers.** Two reviewers veto anything that cannot go live (brand, rights and advertising law; accessibility). They are **not part of the average**: they block until the fix is made.

The math (averages, weighting by fit, first choices) is done by a script, not by the model, because models get arithmetic wrong.

## Install

You need [Claude Code](https://claude.com/claude-code) and [Node.js](https://nodejs.org) (the scripts have no dependencies; they were tested on Node 24).

```text
/plugin marketplace add joaoantxd/personas-skill
/plugin install painel-personas@personas-skill
```

Or from a terminal:

```powershell
claude plugin marketplace add joaoantxd/personas-skill
claude plugin install painel-personas@personas-skill
```

To try it from a local folder, use the folder path instead of `joaoantxd/personas-skill`. To remove it: `claude plugin uninstall painel-personas@personas-skill`.

## Use

Ask in plain language, with the files or the text of the options:

- "Run the persona panel on these 3 covers." (attach the images)
- "Fast panel: which of these 4 captions works best for the gym crowd?"
- "Test these 5 logos with the full panel."
- "Which of these offers do mothers aged 30 to 40 prefer? Take the best part of each."

When it starts, Claude tells you **who it picked** for the panel and opens the tracking screen in your browser. At the end it delivers the table, the consensus, the vetoes and the **recommended decision**.

### Who joins: the AI picks or you pick

| Mode | How it works |
|---|---|
| **The AI picks** (default) | Claude reads the summary of each of the 36 profiles, chooses the audiences and specialists the decision affects (including at least one skeptic) and tells you the list before running. |
| **I pick** | The list you ticked on the **Configurar** (Settings) screen applies: a ready-made panel or persona by persona. |

### Ready-made panels

Choose on the **Configurar** screen (the names are only labels; you can create others):

| Panel | Size | Use it for |
|---|---|---|
| **Essencial** (Essential) | ~18 personas + 2 reviewers | Fast and cheap. Reversible decisions: caption, hashtag, post. |
| **Equilibrado** (Balanced) | ~27 personas + 2 reviewers | More coverage of audiences and specialists. Campaigns. |
| **Completo** (Full) | 36 personas + 2 reviewers | Expensive or controversial decisions: logo, positioning, launch. |

> [!TIP]
> **Cost.** Every persona is an agent. The default (Essential, round 1 only) uses about 20 agents. Rounds 2 and 3 double or triple that and are only worth it when round 1 comes back split. In one real test rounds 2 and 3 changed 5 votes out of 18 personas; in another, none out of 36. The agent limit is configurable.

## Viewer and settings (localhost)

When a panel runs, Claude opens `http://127.0.0.1:4173`. The screen runs **only on your computer**, costs no tokens and uses no AI.

| Tab | What it shows |
|---|---|
| **Acompanhar** (Follow) | Personas answering in real time, the table for each round, the average across rounds, the **Final** result (each persona's last vote), the result by group, the reviewers, the mediator's summary and the **Decision** highlighted. |
| **Configurar** (Settings) | Who joins (AI picks or you pick), ready-made panels, fast or full, agent limit, model and **profile editing** (edit, create and revert). |

![Follow tab of the viewer, with a finished demo panel](docs/visor-acompanhar.png)

A complete real run (fictitious bakery, 4 ad openings, 18 personas + 2 reviewers) is in [`examples/padaria-demo.md`](examples/padaria-demo.md).

The viewer stays open until the panel decides and shuts itself down 10 minutes later. Your choices and edited profiles live in `~/.painel-personas`, so they **survive updates** of the skill.

To open only the settings: `node scripts/painel-visor.mjs --dominio marketing-design` (in the skill folder). To replay a saved panel, add the work folder and `--reproduzir`.

> [!NOTE]
> The viewer only answers on `127.0.0.1`, rejects requests from other sites and only reads the panel's work folder.

## The personas

36 **fictional** profiles (none is a real person or a client) in 5 blocks, plus 2 reviewers. Each profile says who the person is, how much they earn, what is on their mind right now, how they consume media, what makes them stop, what makes them scroll away and **what they do not know** (so the AI does not turn into an expert halfway through the simulation).

| Block | People | For decisions about |
|---|---|---|
| **Young consumers** (6) | University student, gamer, teenager, IT technician, young mother, gym-goer | Short video content, humor, low prices |
| **Adult consumers** (8) | Mother, father, urban professional, newlywed, teacher, ride-hailing driver, nurse, salesperson | Offers to everyday consumers, retail, services |
| **50+ and accessibility** (6) | Retired woman, retired man, low vision, color blind, screen-reader user (blind), ADHD | Every piece: they catch contrast and reading problems |
| **Business owners and B2B buyers** (6) | Business owner, marketing manager, startup founder, dentist, industrial buyer, fashion retailer | Selling a service or product to a company |
| **Specialists** (10) | Art direction, copywriting, brand strategy, social media, UX, paid traffic, video editing, visual identity, conversion, consumer research | Craft, clarity, brand coherence, conversion potential |
| **Reviewers** (2) | Brand and legal (Brazilian consumer and advertising rules); accessibility (WCAG) | They veto; not part of the average |

Specialists **speak from their craft, they do not represent the audience**: what makes the public stop is not always what the art director approves. The mediator explains that conflict.

## Language

There is nothing to configure: Claude **detects the language you write in** and the personas, reviewers and mediator answer in it (the numbers line and the format stay the same). The viewer screen follows your browser language (button **PT | EN** at the top, or `?lang=en`). The profiles and group names stay in Portuguese because the personas are Brazilian: for a decision aimed at another country, the panel says its result is a hypothesis about a Brazilian audience.

## Create your own personas and domains

**Edit or create a persona:** on the Configurar screen, or copy `_modelo-ficha.md` (the profile template) into the block folder. The header (`id`, `nome`, `bloco`, `aderencia`, `resumo`...) is what the scripts read; `aderencia` (`alta`, `media`, `baixa`, `nenhuma`, meaning high, medium, low, none) is the weight in the average.

**Create a new domain** (for example HR, health, accounting):

```text
dominios/<name>/
  _painel.md        what it is for, the blocks and when to include each one
  _blocos.json      display name of each block          (optional)
  _paineis.json     ready-made panels and quota per block  (optional)
  <block>/*.md      profiles (folder name = value of "bloco:")
  revisores/*.md    1 or 2 reviewers
```

Check it with `node scripts/painel-config.mjs --listar` (lists the domains) and `node scripts/consolidar.mjs <lines.txt> --dominio <name>`.

**A domain just for you, outside GitHub:** put the same folder in `~/.painel-personas/dominios/<name>/`. It shows up in `--listar` and works in any project without entering the repository. This is how the author keeps a work-specific accounting domain.

## Repository layout

```text
.claude-plugin/marketplace.json
plugins/painel-personas/
  .claude-plugin/plugin.json
  skills/painel-personas/
    SKILL.md             the script Claude follows
    _rubrica.md          rules and answer format for the personas
    _mediador.md         format of the decision
    _modelo-ficha.md     template for new personas
    scripts/             consolidar, painel-config, painel-visor, validar-fichas, testes, lib-painel (Node)
    visor/               localhost screens (Acompanhar and Configurar)
    dominios/marketing-design/
```

## Development

```powershell
claude plugin validate .
node plugins/painel-personas/skills/painel-personas/scripts/teste-nucleo.mjs
node plugins/painel-personas/skills/painel-personas/scripts/teste-visor.mjs
node plugins/painel-personas/skills/painel-personas/scripts/validar-fichas.mjs --dominio marketing-design
node plugins/painel-personas/skills/painel-personas/scripts/painel-config.mjs --dominio marketing-design
```

`teste-nucleo` covers reading profiles, weighting and the numbers line; `validar-fichas` checks the profiles of a domain. A GitHub Action runs all of this and blocks secrets and private domains. See [CONTRIBUTING.md](CONTRIBUTING.md) and the [CHANGELOG](CHANGELOG.md).

The viewer self-test starts the viewer on a free port with a fake work folder and checks the expected total, the final vote and the shutdown route.

## Limits

- The personas are the **same model** dressed up as people: they are not a sample or market research.
- The debate can push toward a false consensus; if it barely moved the numbers, the mediator says so.
- The brand and legal reviewer is **not legal advice**; the accessibility reviewer does not measure contrast with an instrument.
- The profiles are 240 to 350 words: they are archetypes, not full portraits. Tune them with real data when you have it.

## License

[MIT](LICENSE): you may use, copy, modify and distribute it, including in commercial projects, keeping the copyright notice. The personas are fictional and the panel comes with no warranty.

---

<div align="center">

Made by João Antonio · treat it as a hypothesis, confirm with real data.

</div>
