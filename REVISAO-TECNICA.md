# Asteria — revisão e plano de evolução

Data: 10/10/2026. Revisão estática da versão local, incluindo alterações existentes não commitadas. Não representa certificação visual, de carga ou de segurança.

## Direção

Evoluir o projeto existente para um RPG multiplayer de navegação por tiles, combate com alvo e progressão persistente, inspirado na experiência do Tibia. Preservar contas, personagens, inventários, histórico e identidade própria. O jogo já possui multiplayer WebSocket; publicação na internet é uma etapa de infraestrutura separada.

## Base aproveitável

- Autenticação local, seleção de personagens e SQLite com WAL e gravações incrementais.
- Classes, atributos, proficiências, equipamentos e habilidades.
- Quatro regiões/andares, NPCs, lojas, monstros e quests.
- Cliente Canvas, interface de inventário, chat e reconexão.
- Smoke test HTTP com conta própria de testes.

## Achados prioritários

| Prioridade | Evidência | Consequência e ação |
| --- | --- | --- |
| Alta | `server/index.js`: `LOCAL_SESSION_SECRET` derivado do caminho quando a variável não existe | Segredo previsível. Usar segredo aleatório persistente e configuração explícita em produção; planejar renovação de sessões. |
| Alta | `handleCommand`: `/give itens` sem papel administrativo | Qualquer jogador pode gerar itens. Restringir a ambiente de teste e autorização verificada no servidor. |
| Alta | `movePlayer`: deslocamento fixo a cada comando | Frequência de mensagens determina velocidade. Processar intenção de movimento no tick do servidor, com limite temporal e validação de valores finitos. |
| Alta | `parseWsFrames`: acúmulo sem limite e tratamento parcial do protocolo | Revisar tamanho máximo, fragmentação, máscara, ping/pong, encerramento e clientes lentos; preferir implementação mantida do protocolo. |
| Média | `public/game.js`: duas declarações de `drawPlayer`, `drawMonster` e `drawEquipmentVisual` | A última declaração substitui a anterior. Consolidar renderização e remover caminhos mortos após comparação visual. |
| Média | `public/sprite-system.js`: recortes manuais e linhas com espaçamento irregular | Risco de captura de pixels vizinhos. Atlas regular com frame, pivô dos pés e margens verificados para cada direção. |
| Média | `movePlayer`: colisão apenas com retângulos da muralha | Casas e objetos não formam um mapa navegável completo. Criar tiles de colisão compartilhados pelo servidor e cliente. |
| Média | `tickWorld`: monstros são reposicionados ao entrar na margem de proteção | Comportamento de expulsão, sem navegação por obstáculos. Usar caminho válido e retorno ao spawn. |
| Média | `statePayload`/`broadcastState`: mundo completo para cada conexão a cada 90 ms | Custo cresce com jogadores e entidades. Filtrar por andar/proximidade, enviar definições estáticas uma vez e medir antes de otimizar mais. |
| Média | `sellItem` não exige NPC, enquanto compra exige proximidade | Comércio inconsistente. Padronizar compra e venda com NPC, andar, distância e estado do personagem. A venda remota atual foi pedida anteriormente: alteração deve ser comunicada como mudança de regra. |
| Média | `package.json` declara Node >=18; banco usa `node:sqlite` | Instalação pode atender ao manifesto e falhar no startup. Alinhar versão mínima com runtime testado. |

## Sequência proposta

1. **Estabilidade e integridade:** segredo de sessão, permissões de comandos de teste, limites de rede e movimento autoritativo. Criar cenário de testes isolado e backup restaurável antes de migrações.
2. **Navegação:** grade lógica, oito direções, caminho ao clicar, colisões de construções, escadas/portais e proteção definida no mapa. Interpolar apenas o desenho no cliente.
3. **Combate:** alvo persistente, ataque básico automático, perseguir/parar, alcance e linha de visão. Manter ataque físico básico sem mana; habilidades têm custos próprios. Definir regras de PvP e proteção centralizadas.
4. **Personagens e arte:** um renderizador, sprites regulares em quatro direções, animação de passos e camadas compatíveis de equipamentos; validar todos os quadros em uma tela de inspeção.
5. **Economia e mundo:** comércio consistente, loot, capacidade, XP e recompensas balanceados; quests com etapas e NPCs; cidades e andares com rotas reais.
6. **Interface e publicação:** painéis compactos e estáveis, lista de combate, atalhos visíveis, mensagens úteis; depois HTTPS/WSS, domínio, backups, logs e teste com jogadores simultâneos.

## Critérios de aceite

- A mesma intenção durante o mesmo período produz distância equivalente, independentemente da frequência de pacotes.
- Personagens e monstros não atravessam obstáculos; jogadores chegam a destinos acessíveis por clique.
- Ataques respeitam alvo, andar, alcance, obstáculos, recarga e proteção no servidor.
- Dois clientes veem o mesmo resultado de combate, loot e movimentação.
- Relogar mantém inventário, XP, quests e histórico; interrupções não duplicam recompensas.
- Nenhum quadro de animação mostra pixels de personagens vizinhos ou desloca a âncora dos pés.
- Compra/venda não cria ouro ou itens sem a contrapartida correspondente.
- Testes automatizados são complementados por validação visual; servir um PNG com HTTP 200 não valida a animação.

## Primeira implementação concluída

- Movimento processado no tick do servidor: frequência de mensagens não aumenta velocidade; comandos expiram e coordenadas inválidas são rejeitadas. Passos menores verificam a muralha e o clique não ultrapassa o destino informado.
- Chave de sessão local aleatória e persistente, com configuração obrigatória em produção. Login antigo precisa ser renovado; contas e personagens não foram removidos.
- `/give itens` e entrega automática pelo nome Rafa agora exigem ambiente de desenvolvimento ativado e conta explicitamente autorizada. Itens existentes permanecem salvos.
- Runtime declarado alinhado a Node 24; módulos de movimento e segurança separados do servidor principal.
- `npm test`: seis testes passaram.
- `node server/check-isolated.js`: smoke test passou usando banco temporário e porta livre. A primeira execução restrita falhou por `EACCES`; a execução autorizada com conexão local liberada passou.
- Sintaxe de servidor/cliente verificada. O diff ainda contém espaços finais em alterações anteriores, não removidos nesta etapa.
- Não houve validação visual nesta etapa. Navegação por tiles, colisões de casas, consolidação dos sprites e revisão completa do protocolo WebSocket continuam pendentes; não considerar o servidor pronto para publicação pública.

## Verificação desta revisão

- Runtime observado: Node v24.14.1.
- `node --check server/index.js` e `node --check public/game.js`: sem erros de sintaxe reportados.
- `npm run check`: falhou com `fetch failed` ao acessar o servidor local. Os testes funcionais não foram concluídos; é necessário executar o servidor e repetir em ambiente de teste.
- Não foi realizada validação visual no navegador nem teste de carga nesta revisão.
- Alterações preexistentes em `public/game.js`, `public/index.html` e `server/index.js` foram preservadas. Esta etapa adiciona apenas o relatório, sem alterar as regras do jogo.

## Fontes

- https://www.tibia.com/gameguides/?section=combat&subtopic=manual
- https://www.tibia.com/gameguides/?section=interface&subtopic=manual

Usar as referências para especificar mecânicas; não presumir que as regras atuais de Asteria já são equivalentes. Por exemplo, a regeneração em zona protegida e o PvP opcional atuais são escolhas diferentes.
