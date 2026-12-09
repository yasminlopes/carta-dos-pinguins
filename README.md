# carta dos pinguins

> Tem coisa que a gente precisa escrever, mesmo sem mandar.

Uma carta que só abre com senha. O texto, as fotos e os desenhos são cifrados na hora do build (AES-GCM, chave derivada com PBKDF2), então nada disso vai aberto pro navegador, e a senha nem vai.

## Usar

```bash
pnpm install
cp .env.example .env
pnpm dev
```

A carta, a senha e as dicas ficam no `.env`, fora do git. No texto, linha em branco começa um parágrafo, `# ` vira título, `## ` começa um capítulo numa página nova (`## Título ~ nome` põe um desenho em cima), `> ` vira despedida, `| ` vira bilhete e `~ nome` põe um desenho (um SVG do objeto `scenes`, exportado pelo `private/scenes.ts`, que também fica fora do git). `~? nome` põe um desenho só se ele couber no espaço que sobrou na página (encolhe até caber, senão some). `__assim__` sublinha, e `__assim__[id]` vira um print de conversa que abre ao passar o mouse ou tocar: o print é um bloco `@ id quando`, com uma linha por mensagem, `+ hh:mm texto` pras suas e `- hh:mm texto` pras da outra pessoa. `~ foto 1 2` mostra `LETTER_PHOTO_1` e `LETTER_PHOTO_2` (webp em base64). `LETTER_PLAYLIST` é opcional: o código de uma playlist do Spotify, que vira um botão de ouvir durante a leitura. `LETTER_DARK_TEXT` também é opcional: a carta preta, com a mesma marcação. Com ela, aparece um pinguim no canto da tela pra escolher qual carta abrir, e a mesma senha abre as duas. O texto fica entre aspas simples, então não use apóstrofo nele.

Na hospedagem, rode `pnpm bundle` e cadastre `LETTER_PASSWORD`, `LETTER_HINTS` e `LETTER_BUNDLE` (o conteúdo do `private/bundle.txt`). Mudou a carta, gere de novo. Nunca use o prefixo `VITE_`, porque ele manda o valor pro navegador.

Aviso de abertura, opcional: com `LETTER_NOTICE_KEY` e `LETTER_NOTICE_TOPIC` preenchidos, cada vez que alguém acerta a senha chega um "Abriram a carta." nesse canal do [ntfy](https://ntfy.sh). Não guarda IP, aparelho nem lugar. Abrindo o site uma vez com `#` e o valor de `LETTER_OWNER_KEY` no fim do endereço, aquele aparelho para de avisar. Use valores longos e aleatórios nos três.

## Pastas

- `src/core`: a senha e a carta trancada.
- `src/features`: envelope, livro (`book`), marcador de página (`bookmark`), música (`player`), aviso de abertura (`notice`), recordações (`scrapbook`), carta preta (`shade`) e prints (`receipt`), cada um com o seu código e o seu estilo.
- `src/shared`: o que todo mundo usa (pinguins, cores, ajudantes de tela).
- `build`: junta e cifra a carta na hora do build.

## Cuidado

O `vercel.json` só deixa rodar o código do próprio site e o tocador do Spotify, e pede pros buscadores não indexarem nada. Noutra hospedagem, repita esses cabeçalhos. E troque o endereço das tags `og:` no `index.html`, que montam a prévia do link com o `public/og.png`.

As dicas ficam em `LETTER_HINTS`, separadas por `|`: a primeira aparece sempre, e as outras conforme a pessoa erra. Todas dão pra ler no código da página. Senha curta dá pra descobrir por tentativa: prefira uma frase. A cada 10 erros os pinguins viram de costas e o campo trava por um tempo (1, 2, 5 e depois sempre 10 minutos), mas isso é só brincadeira no navegador, não é segurança.
