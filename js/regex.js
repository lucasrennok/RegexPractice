'use strict';

// ---------------------------------------------------------------------------
// Elementos
// ---------------------------------------------------------------------------
const el = {
  pattern: document.getElementById('pattern'),
  target: document.getElementById('target'),
  replacement: document.getElementById('replacement'),
  highlight: document.getElementById('highlight'),
  matchCount: document.getElementById('matchCount'),
  matchDetails: document.getElementById('matchDetails'),
  replaceResult: document.getElementById('replaceResult'),
  error: document.getElementById('error'),
  flags: {
    g: document.getElementById('flag-g'),
    i: document.getElementById('flag-i'),
    m: document.getElementById('flag-m'),
    s: document.getElementById('flag-s'),
    u: document.getElementById('flag-u'),
    y: document.getElementById('flag-y'),
  },
};

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function lerFlags() {
  return Object.keys(el.flags)
    .filter((f) => el.flags[f].checked)
    .join('');
}

// Coleta todas as ocorrências, tratando matches de largura zero para não
// entrar em loop infinito (ex.: a*, \b).
function coletarMatches(regex, texto) {
  const matches = [];
  if (regex.global || regex.sticky) {
    regex.lastIndex = 0;
    let m;
    let guarda = 0;
    while ((m = regex.exec(texto)) !== null) {
      matches.push(m);
      if (m.index === regex.lastIndex) regex.lastIndex++;
      if (++guarda > 100000) break;
    }
  } else {
    const m = regex.exec(texto);
    if (m) matches.push(m);
  }
  return matches;
}

// Monta o texto com os matches destacados.
function montarHighlight(texto, matches) {
  const ranges = matches
    .map((m) => [m.index, m.index + m[0].length])
    .filter((r) => r[1] > r[0])
    .sort((a, b) => a[0] - b[0]);

  let html = '';
  let cursor = 0;
  for (const [ini, fim] of ranges) {
    if (ini < cursor) continue; // ignora sobreposição
    html += escapeHtml(texto.slice(cursor, ini));
    html += '<mark>' + escapeHtml(texto.slice(ini, fim)) + '</mark>';
    cursor = fim;
  }
  html += escapeHtml(texto.slice(cursor));
  return html || '<span class="muted">—</span>';
}

// Lista os matches com seus grupos (numerados e nomeados).
function montarDetalhes(matches) {
  if (matches.length === 0) return '';
  let html = '';
  matches.forEach((m, i) => {
    html += '<div class="match-item">';
    html +=
      '<div class="m-head">Match ' +
      (i + 1) +
      ' <span class="m-value">' +
      escapeHtml(m[0] || '(vazio)') +
      '</span> <span class="muted">no índice ' +
      m.index +
      '</span></div>';

    const grupos = m.slice(1);
    if (grupos.length > 0 && grupos.some((g) => g !== undefined)) {
      html += '<ul class="groups">';
      grupos.forEach((g, gi) => {
        html +=
          '<li>grupo <b>' +
          (gi + 1) +
          '</b>: ' +
          (g === undefined ? '<i>sem match</i>' : escapeHtml(g)) +
          '</li>';
      });
      html += '</ul>';
    }

    if (m.groups) {
      const nomes = Object.keys(m.groups);
      if (nomes.length) {
        html += '<ul class="groups">';
        nomes.forEach((nome) => {
          const v = m.groups[nome];
          html +=
            '<li>grupo <b>&lt;' +
            escapeHtml(nome) +
            '&gt;</b>: ' +
            (v === undefined ? '<i>sem match</i>' : escapeHtml(v)) +
            '</li>';
        });
        html += '</ul>';
      }
    }
    html += '</div>';
  });
  return html;
}

// ---------------------------------------------------------------------------
// Execução principal (ao vivo)
// ---------------------------------------------------------------------------
function executar() {
  const patternTxt = el.pattern.value;
  const texto = el.target.value;
  const flags = lerFlags();

  el.error.hidden = true;

  if (patternTxt === '') {
    el.highlight.innerHTML = escapeHtml(texto) || '<span class="muted">—</span>';
    el.matchCount.textContent = '0 matches';
    el.matchDetails.innerHTML = '';
    el.replaceResult.hidden = true;
    return;
  }

  let regex;
  try {
    regex = new RegExp(patternTxt, flags);
  } catch (err) {
    el.error.hidden = false;
    el.error.textContent = 'Regex inválida: ' + err.message;
    el.highlight.innerHTML = escapeHtml(texto);
    el.matchCount.textContent = '—';
    el.matchDetails.innerHTML = '';
    return;
  }

  const matches = coletarMatches(regex, texto);

  el.highlight.innerHTML = montarHighlight(texto, matches);
  el.matchCount.textContent =
    matches.length + (matches.length === 1 ? ' match' : ' matches');
  el.matchDetails.innerHTML = montarDetalhes(matches);

  // Substituição (se preenchida)
  const rep = el.replacement.value;
  if (rep !== '') {
    try {
      el.replaceResult.hidden = false;
      el.replaceResult.textContent = texto.replace(regex, rep);
    } catch (err) {
      el.replaceResult.hidden = false;
      el.replaceResult.textContent = 'Erro na substituição: ' + err.message;
    }
  } else {
    el.replaceResult.hidden = true;
  }
}

// ---------------------------------------------------------------------------
// Exemplos didáticos
// ---------------------------------------------------------------------------
const PRESETS = [
  {
    title: 'E-mail',
    pattern: '[\\w.+-]+@[\\w-]+\\.[\\w.-]+',
    flags: 'g',
    target: 'Fale com ana.souza@email.com ou suporte@teste.com.br',
    desc: 'Captura endereços de e-mail simples.',
  },
  {
    title: 'URL',
    pattern: 'https?://[^\\s]+',
    flags: 'g',
    target: 'Veja https://exemplo.com e http://site.org/pagina',
    desc: 'http ou https seguido de qualquer coisa sem espaço.',
  },
  {
    title: 'CEP (BR)',
    pattern: '\\d{5}-?\\d{3}',
    flags: 'g',
    target: 'CEPs: 13000-000, 01310100 e 04567-890',
    desc: '5 dígitos, hífen opcional, mais 3 dígitos.',
  },
  {
    title: 'CPF',
    pattern: '\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}',
    flags: 'g',
    target: 'CPF: 123.456.789-09 (exemplo fictício)',
    desc: 'Formato 000.000.000-00.',
  },
  {
    title: 'Telefone (BR)',
    pattern: '\\(?\\d{2}\\)?\\s?9?\\d{4}-?\\d{4}',
    flags: 'g',
    target: 'Ligue (19) 99876-5432 ou 1133334444',
    desc: 'DDD opcional entre parênteses, 9 opcional, 8-9 dígitos.',
  },
  {
    title: 'Data dd/mm/aaaa',
    pattern: '([0-3]?\\d)/([01]?\\d)/(\\d{4})',
    flags: 'g',
    target: 'Datas: 25/11/2026 e 1/2/2025',
    desc: 'Três grupos capturando dia, mês e ano.',
  },
  {
    title: 'Grupos nomeados',
    pattern: '(?<dia>\\d{2})/(?<mes>\\d{2})/(?<ano>\\d{4})',
    flags: 'g',
    target: 'Vencimento: 05/12/2026',
    desc: 'Mesma data, mas com grupos com nome (dia, mes, ano).',
  },
  {
    title: 'Palavra repetida',
    pattern: '\\b(\\w+)\\s+\\1\\b',
    flags: 'gi',
    target: 'isso isso é um erro erro comum de digitação',
    desc: 'Backreference \\1: acha uma palavra repetida em seguida.',
  },
  {
    title: 'Hora HH:MM',
    pattern: '([01]?\\d|2[0-3]):[0-5]\\d',
    flags: 'g',
    target: 'Reunião às 09:30, almoço 12:00, fim 23:59',
    desc: 'Alternância (|) para validar a faixa das horas.',
  },
  {
    title: 'Cor hexadecimal',
    pattern: '#[0-9a-fA-F]{6}\\b',
    flags: 'g',
    target: 'Cores: #4f46e5, #FDE68A e #000000',
    desc: 'Classe de caracteres com faixa e quantificador {6}.',
  },
];

function renderPresets() {
  const box = document.getElementById('presets');
  PRESETS.forEach((p) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset';
    btn.innerHTML =
      '<div class="p-title">' +
      escapeHtml(p.title) +
      '</div><div class="p-pattern">/' +
      escapeHtml(p.pattern) +
      '/' +
      escapeHtml(p.flags) +
      '</div><div class="p-desc">' +
      escapeHtml(p.desc) +
      '</div>';
    btn.addEventListener('click', () => {
      el.pattern.value = p.pattern;
      el.target.value = p.target;
      Object.keys(el.flags).forEach((f) => {
        el.flags[f].checked = p.flags.includes(f);
      });
      el.replacement.value = '';
      executar();
      el.pattern.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    box.appendChild(btn);
  });
}

// ---------------------------------------------------------------------------
// Cheatsheet
// ---------------------------------------------------------------------------
const CHEAT = [
  {
    title: 'Âncoras',
    rows: [
      ['^', 'Início da string (ou da linha com a flag m)'],
      ['$', 'Fim da string (ou da linha com a flag m)'],
      ['\\b', 'Fronteira de palavra'],
      ['\\B', 'Não-fronteira de palavra'],
    ],
  },
  {
    title: 'Classes de caracteres',
    rows: [
      ['.', 'Qualquer caractere (menos quebra de linha)'],
      ['\\d / \\D', 'Dígito / não-dígito'],
      ['\\w / \\W', 'Letra, número ou _ / o oposto'],
      ['\\s / \\S', 'Espaço em branco / não-espaço'],
      ['[abc]', 'a, b ou c'],
      ['[^abc]', 'Qualquer um menos a, b ou c'],
      ['[a-z]', 'Faixa de a até z'],
    ],
  },
  {
    title: 'Quantificadores',
    rows: [
      ['*', '0 ou mais'],
      ['+', '1 ou mais'],
      ['?', '0 ou 1 (opcional)'],
      ['{n}', 'Exatamente n'],
      ['{n,}', 'n ou mais'],
      ['{n,m}', 'Entre n e m'],
      ['*?  +?', 'Versão "preguiçosa" (o mínimo possível)'],
    ],
  },
  {
    title: 'Grupos e alternância',
    rows: [
      ['(...)', 'Grupo de captura'],
      ['(?:...)', 'Grupo sem captura'],
      ['(?<nome>...)', 'Grupo nomeado'],
      ['\\1', 'Backreference ao grupo 1'],
      ['a|b', 'a ou b (alternância)'],
    ],
  },
  {
    title: 'Lookaround',
    rows: [
      ['(?=...)', 'Lookahead positivo'],
      ['(?!...)', 'Lookahead negativo'],
      ['(?<=...)', 'Lookbehind positivo'],
      ['(?<!...)', 'Lookbehind negativo'],
    ],
  },
  {
    title: 'Flags',
    rows: [
      ['g', 'Global — todas as ocorrências'],
      ['i', 'Ignora maiúsculas/minúsculas'],
      ['m', 'Multiline — ^ e $ por linha'],
      ['s', 'Dotall — . também casa quebra de linha'],
      ['u', 'Unicode'],
      ['y', 'Sticky — casa a partir de lastIndex'],
    ],
  },
];

function renderCheatsheet() {
  const box = document.getElementById('cheatsheet');
  CHEAT.forEach((grupo) => {
    const div = document.createElement('div');
    div.className = 'cheat-group';
    let rows = '';
    grupo.rows.forEach((r) => {
      rows +=
        '<tr><td>' + escapeHtml(r[0]) + '</td><td>' + escapeHtml(r[1]) + '</td></tr>';
    });
    div.innerHTML =
      '<h3>' +
      escapeHtml(grupo.title) +
      '</h3><table class="cheat-table"><tbody>' +
      rows +
      '</tbody></table>';
    box.appendChild(div);
  });
}

// ---------------------------------------------------------------------------
// Inicialização
// ---------------------------------------------------------------------------
['input', 'keyup'].forEach((ev) => {
  el.pattern.addEventListener(ev, executar);
  el.target.addEventListener(ev, executar);
  el.replacement.addEventListener(ev, executar);
});
Object.values(el.flags).forEach((cb) => cb.addEventListener('change', executar));

renderPresets();
renderCheatsheet();
executar();
