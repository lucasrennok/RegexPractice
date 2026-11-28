# 🧩 Regex Playground

Um **playground didático** para aprender e testar **expressões regulares
(regex)** direto no navegador. Você digita um pattern, vê os resultados
destacados **ao vivo** no texto e aprende com exemplos prontos e um cheatsheet.

É um site estático, sem dependências e sem build — é só abrir o `index.html`.

<img src="preview.png" width="520" alt="Prévia do Regex Playground" />

## ✨ O que dá pra fazer

- **Teste ao vivo:** digite o pattern e o texto; os matches são destacados na
  hora, sem precisar clicar em nada.
- **Flags:** ligue/desligue `g`, `i`, `m`, `s`, `u`, `y` com um clique.
- **Grupos:** veja os grupos de captura **numerados** e os **grupos nomeados**
  (`(?<nome>...)`) de cada match, com o índice onde ele começa.
- **Substituição:** informe um texto de substituição usando `$1`, `$2`,
  `$<nome>` e veja o resultado do `replace`.
- **Exemplos para aprender:** 10 patterns comentados (e-mail, URL, CEP, CPF,
  telefone, data, grupos nomeados, backreference, hora, cor hex). Clique em um e
  ele carrega o pattern + um texto de teste.
- **Cheatsheet:** uma referência rápida de âncoras, classes de caracteres,
  quantificadores, grupos, lookaround e flags.

## 🚀 Como usar

Basta abrir o arquivo `index.html` no navegador. Se preferir servir localmente:

```sh
# com Python
python -m http.server
# ou com Node
npx serve .
```

E acesse `http://localhost:8000` (ou a porta indicada).

## 🧠 Como funciona

Tudo roda no navegador, em JavaScript puro (`js/regex.js`). O pattern e as flags
viram um objeto `RegExp`, e os matches são coletados com `exec()` em laço —
tratando **matches de largura zero** (como `a*` ou `\b`) para nunca entrar em
loop infinito. Regex inválida mostra a mensagem de erro em vez de quebrar.

## 📁 Estrutura

```
index.html        # a página
css/style.css     # estilo (sem frameworks)
js/regex.js       # lógica do playground, exemplos e cheatsheet
```

## 📚 Dica de estudo

Comece pelos **exemplos**: clique em um, observe o pattern e os grupos, e depois
mude pedaços dele para ver o efeito. Use o **cheatsheet** como consulta rápida
enquanto monta os seus próprios padrões.
