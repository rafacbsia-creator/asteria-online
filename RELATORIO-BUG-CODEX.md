# Bug: Codex fecha/trava ao abrir link localhost pelo chat

## Resumo

Ao clicar em um link local do tipo `http://127.0.0.1:3000` dentro do Codex Desktop, o aplicativo fecha ou trava. O servidor local do jogo está funcionando normalmente; o problema ocorre no Codex/app ao abrir o link.

## Ambiente observado

- Sistema: Windows
- App: OpenAI Codex Desktop
- Pacote observado: `OpenAI.Codex_26.707.6957.0_x64__2p2nqsd0c76g0`
- Processo principal observado: `ChatGPT.exe`
- Versão do processo reportada pelo Windows Error Reporting: `150.0.7871.115`
- URL local usada: `http://127.0.0.1:3000`

## Passos para reproduzir

1. Iniciar um servidor local em `127.0.0.1:3000`.
2. Enviar ou visualizar no Codex uma URL local como `http://127.0.0.1:3000`.
3. Clicar no link dentro da interface do Codex.
4. O Codex fecha/trava.

## Evidência local

O Visualizador de Eventos do Windows registrou eventos recentes de `Windows Error Reporting` com:

- Nome do Evento: `AppHangTransient`
- Processo: `ChatGPT.exe`
- Versão: `150.0.7871.115`
- IDs de relatório observados:
  - `c1408a8e-42a9-46e9-8f2f-c50ecf7f1f5e`
  - `98b8893a-0e0d-4490-86ae-d16dc4b10960`

Também existem erros do Windows envolvendo NVIDIA Container/InPageError, mas o evento diretamente relacionado ao fechamento/travamento do Codex é o `AppHangTransient` em `ChatGPT.exe`.

## Workaround usado

Não clicar em links dentro do Codex. Em vez disso:

1. Rodar `npm start`.
2. Digitar manualmente `http://127.0.0.1:3000` no navegador.
3. Validar o projeto pelo Codex com `npm run check`.

## Resultado esperado

Clicar em uma URL local no Codex deveria abrir o navegador externo ou o navegador integrado sem fechar/travar o aplicativo.
