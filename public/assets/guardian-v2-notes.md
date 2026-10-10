# Guardião v2

Criado com a ferramenta integrada de geração de imagens em 10/10/2026.
Arquivo utilizado: `asteria-guardian-walk-v2.png`. PNG original preservado, sem processamento destrutivo da imagem.

Prompt inicial: production pixel-art sprite sheet for Asteria, a top-down 2D RPG inspired by classic Tibia. Original compact steel knight, gold trim, blue short cape, closed helmet, sword and blue shield. Exactly four columns and four rows on transparent background. Rows south, west, east, north. Columns neutral, left step, passing, right step. Same scale, full weapon inside each cell, stable foot baseline, no labels or shadows.

Prompt de ajuste: preserve the character, transparent background, equal grid, scale, directions and attached sword/shield. Correct the walk cycle: standing, left foot forward, neutral passing, opposite right foot forward. Visible alternating leg motion, same helmet/chest proportions and baseline. No text, shadows or checkerboard.

Integração: células independentes; centro do capacete como âncora horizontal; base dos pés como âncora vertical; escala única entre direções e jogadores. Fase de caminhada baseada no deslocamento interpolado, com interpolação independente da taxa de quadros.

Inspeção: `/character-preview.html`. O novo atlas é exclusivo do Guardião; as demais classes mantêm a arte anterior, com a melhoria compartilhada de posicionamento e escala. Não representa troca visual de equipamento por item.
