# Estética Sheyla Xavier — esboço do site

Esboço de site de uma página para a Estética Sheyla Xavier (Caieiras-SP), especialista em pós-operatório e pós-parto.

Publicado em: https://lyleproject.github.io/sheyla-xavier-esboco/

## Estrutura

- `index.html` — página única com as 8 seções: início, pós-parto, pós-operatório, antes e depois, tratamentos, sobre, depoimentos e contato.
- `assets/css/style.css` — estilos (cores e fontes da marca, responsivo, animações).
- `assets/js/main.js` — menu, animações ao rolar, contadores, linha do tempo, comparador antes/depois, carrossel e versões de época.
- `assets/img/` — imagens em WebP (e a imagem de compartilhamento em JPG).

Não há etapa de build: é só HTML, CSS e JavaScript.

## Versões de época

A página troca de versão sozinha, conforme a data de quem acessa:

| Período | Versão | Chamada |
| --- | --- | --- |
| 20/11 a 25/12 | Natal | "Presenteie quem você ama com cuidado" |
| 26/12 a 31/12 | Ano-Novo | "Comece o ano se cuidando" (o ano é calculado automaticamente) |
| Restante do ano | Normal | — |

Para ver cada versão em qualquer dia, use o seletor **Prévia** no canto inferior esquerdo ou os endereços:

- `?previa=normal`
- `?previa=natal`
- `?previa=ano-novo`

O seletor **Prévia** existe para a apresentação do esboço. Na versão final, basta remover o bloco `<div class="previa">` do `index.html`.

## Pontos a confirmar com a cliente

- Dias e horários de atendimento (o site diz apenas "com hora marcada").
- Descrições dos métodos Slim Mould, Método VIS e Slim Flacity (estão genéricas).
- Fotos de banco de imagem (ver `CREDITOS.md`): o ideal é trocar por fotos próprias na versão final.

## Ver no computador

Abra o `index.html` no navegador ou sirva a pasta com qualquer servidor estático.
