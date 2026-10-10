# Asteria Online

Protótipo inicial de RPG MMO 2D feito do zero para rodar no navegador.

Requer Node.js 24 ou superior.

## Validação isolada e configuração local

- `npm test`: regras de movimento e segurança, sem abrir o banco do jogo.
- `npm run check:isolated`: inicia servidor em porta livre e banco temporário, executa o smoke test e encerra o ambiente.
- `ASTERIA_DATA_DIR`: diretório opcional para separar ambientes. Sem essa variável, continua usando `data/`.
- A chave local é gerada em `data/session-secret.key`. Preserve esse arquivo entre reinícios e não o publique. Sessões emitidas pela chave antiga exigem novo login; personagens continuam salvos.
- Em produção, configure `LOCAL_SESSION_SECRET` aleatório com pelo menos 32 caracteres.
- Entregas de itens de desenvolvimento ficam desligadas. Para testes locais, exigem `ENABLE_DEV_COMMANDS=1` e `DEV_ACCOUNT` com a conta autorizada; são sempre bloqueadas em produção.
- O movimento agora é calculado no tick do servidor, com expiração de comandos, velocidade independente do volume de mensagens e parada no destino informado. Navegação que contorna casas ainda será uma etapa posterior.

## Como rodar sem depender do Codex

Use este método se o Codex fechar ao clicar em links locais.

1. Abra a pasta do projeto no Windows Explorer.
2. Dê dois cliques em `iniciar-jogo.bat`.
3. Aguarde alguns segundos.
4. O navegador abrirá automaticamente em `http://127.0.0.1:3000`.

Mantenha a janela preta do servidor aberta enquanto joga. Se fechar a janela, o jogo sai do ar.

## Como rodar manualmente

```bash
npm start
```

Depois digite manualmente no navegador:

```text
http://127.0.0.1:3000
```

Evite clicar nesse endereço dentro do Codex se o aplicativo estiver fechando.

## Teste rápido

Com o servidor rodando:

```bash
npm run check
```

Esse teste valida página, API, criação de personagem, inventário inicial, habilidades e estado do mundo.

## Fluxo de entrada

1. Tela de login local da conta.
2. Tela de seleção/criação de personagem.
3. Entrada no mundo com personagem persistente.

A seleção usa o mesmo nome e classe para recuperar o personagem salvo.

## Teste multiplayer local

Abra a mesma URL em duas abas ou janelas do navegador. O jogo agora usa WebSocket para atualização em tempo real.

## Controles

- WASD ou setas: mover
- Espaço: ataque básico no monstro mais próximo
- 1, 2, 3: habilidades da classe
- I: abrir/fechar inventário
- Clique em um item no inventário: usar ou equipar
- H: abrir/fechar histórico e conquistas
- Q: abrir/fechar o diário de quests
- Botão Ressurgir: aparece após morte
- Enter: focar no chat

## Sistemas atuais

- Servidor Node.js sem dependências externas
- WebSocket nativo para multiplayer em tempo real
- Barras superiores de vida e mana no estilo MMO clássico
- Cliente HTML/CSS/Canvas
- Mundo 2D com câmera
- Jogadores simultâneos por abas diferentes
- NPCs com falas contextuais
- Monstros com perseguição, ataque, vida, respawn, XP e ouro
- Habilidades por classe
- Inventário estilo RPG clássico com slots de equipamento, moeda e mochila
- Inventário agrupado por quantidade, com uso/equipamento por clique
- Personagem salvo de forma incremental no SQLite local
- Histórico persistente de criação, login, loot, abates, evolução, morte, ressurgimento e uso de itens
- Conquistas persistentes
- Área segura no Círculo Lunar: monstros não atacam e o jogador regenera aos poucos
- Condições do jogador no HUD: área segura, escudo, velocidade e ferido
- Chat global simples
- Quatro andares expandidos, cada um com assentamento, spawn e NPCs próprios
- Diário de quests por andar com XP, ouro, itens e resgate persistente
- PvP opcional fora da cidadela protegida
- Visual customizado com tema de fantasia
- Layout estilo cliente clássico de MMO padronizado em todas as telas: login, personagem, jogo, inventário, skills, histórico, configurações e morte
- Acampamento top-down com tendas, caixas, barris, fogueira, carroça, chão de pedra e bordas rochosas

## Classes

- Guardião: mais vida, escudo e dano em área próximo
- Arcanista: dano à distância, nova em área e proteção arcana
- Patrulheiro: ataques rápidos, saraivada e velocidade
- Clérigo: cura, luz punitiva e aura em área

## Próximos passos sugeridos

1. Separar o servidor em módulos de autenticação, mundo, combate e persistência.
2. Adicionar colisão detalhada para casas e objetos internos.
3. Substituir a troca direta de andar por escadas e portais no mapa.
4. Criar testes automatizados específicos para inventário cheio e conclusão de quests.
5. Adicionar logs estruturados e painel de administração.
