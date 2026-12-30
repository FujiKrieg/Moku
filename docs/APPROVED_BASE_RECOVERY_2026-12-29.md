# Recuperação a partir da versão aprovada — 29/12/2026

## Regra de base

Esta branch foi criada diretamente a partir da versão aprovada pelo usuário e não a partir do HEAD mais recente.

- Moku Test #28: Moku `cf6d60f6fa3a2587f6b617ecace6433f65138837`; Tsunagu `2b49df858754d14a38e9929ca5cd04e9eaa09d40`.
- Moku recovery branch: `recovery/approved-28-port-extensions-reader-20261229`.
- Tsunagu recovery branch: `recovery/approved-28-port-extensions-reader-20261229`.
- As branches antigas `work/windows-desktop` permanecem preservadas e não foram resetadas.

A regra está agora registrada como obrigatória no `PROJECT_CONTEXT.md` compartilhado pelos dois repositórios: #28 é a base técnica, e versões posteriores são somente fontes de patches seletivos.

## Mudanças reaproveitadas no Moku

- Interface de gerenciamento de extensões, cartões e biblioteca por extensão, usando as fontes persistidas da obra para agrupar variantes corretamente.
- Listagem de obras associadas a fontes removidas/indisponíveis para que continuem acessíveis à migração.
- Políticas/filtros de saúde de extensões e regras para atualização de índices.
- Fluxo de migração com seleção de múltiplas fontes, revisão e preservação de snapshots independentes para buscas de migração.
- Correções de retomada exata do capítulo salvo quando a variante ativa é diferente, protegendo o comportamento da Home e das rotas de leitura.
- Correções do leitor para mapeamento de páginas/spreads, gestos stale, virada, Chapter Picker e estabilidade do Long Strip durante decodificação/reflow.
- Diagnósticos numéricos de seek e seleção de capítulo, sem persistir IDs, nomes ou texto do conteúdo.
- Adaptação explícita das ações Install/Update/Uninstall ao contrato GraphQL da #28: UI trabalha com ID da linha; a fronteira do adapter envia o `packageName` exigido pelo backend aprovado.
- A API de capítulos consulta uma linha `MediaSource` persistida por ID para que capítulos de uma fonte indisponível possam ser carregados sem fallback para outra variante.

## Mudanças reaproveitadas no Tsunagu

- Rota interna para listar capítulos pela linha persistida de `MediaSource`, validando que a fonte pertence à obra pedida.
- Testes que verificam source row válida, extensão removida, isolamento dos capítulos e rejeição de vazamento entre obras.
- A implementação usa queries/tabelas já existentes na #28. Nenhuma migration foi adicionada ou aplicada.

## Deliberadamente não importado

- O HEAD completo de `work/windows-desktop` e suas centenas de commits.
- HomeHighlights/rotação e outras alterações de Home posteriores à #28.
- Migrations de identidade composta, alterações destrutivas de schema e Sync V2.
- Ciclo de vida atômico de instalação/atualização de extensões que depende dos contratos e migrations mais recentes. Esse trabalho continua preservado na branch histórica para análise/backport separado; não deve ser descartado nem copiado parcialmente sem os seus requisitos de backend.
- Qualquer mudança sem compatibilidade demonstrada com os contratos de instalação e dados da #28.

## Estado e validação

- A branch Moku é derivada do commit aprovado #28 e mantém os componentes visuais centrais de Home da #28; Home não foi redesenhada. Somente a lógica de retomada por variante foi adaptada. Ainda é necessária validação visual no Windows, inclusive para confirmar que a Home abre e que o ActivityHeatmap continua com o comportamento esperado.
- A branch Tsunagu é derivada do pin de backend do #28 e contém apenas a rota de capítulos por source row nesta rodada.
- PRs de validação em rascunho: [Moku #1](https://github.com/mYagoSec/Moku/pull/1) e [Tsunagu #6](https://github.com/mYagoSec/Tsunagu/pull/6). Não fazer merge. Nenhum merge foi executado.
- Nenhum banco real, backup ou dados de usuário foi usado no build. O instalador gerado é isolado e deve ser validado em perfil Moku Test antes de qualquer decisão sobre adoção.

## Proteções

Nenhum banco real, backup, dados do usuário ou dados originais do Suwayomi foi alterado. Nenhum commit foi feito em `main` ou upstream. Não houve reset destrutivo, force-push ou merge das branches de trabalho.

## CI e build Windows — atualização de 29/12/2026

- Moku Desktop Validation run [52630542729](https://github.com/mYagoSec/Moku/actions/runs/52630542729) passou no commit funcional `5218f5f4c1a2ee5be62b93e161f261e296df46af`: diagnósticos Svelte/TypeScript, checagem de traduções, 463 testes unitários (0 falhas) e build de produção do frontend.
- Uma segunda execução, [52630873111](https://github.com/mYagoSec/Moku/actions/runs/52630873111), também concluiu com sucesso no commit de configuração do workflow `331545697e30990f29310bd37bfc50e771b101b3), incluindo diagnósticos, traduções, testes unitários e build de produção.
- O workflow [Windows Test Installer 52630873403](https://github.com/mYagoSec/Moku/actions/runs/52630873403) concluiu com sucesso. Ele fez checkout das duas branches recovery, compilou o backend Go do Tsunagu, gerou o sandbox JAR, verificou o runtime, compilou o aplicativo desktop Windows e publicou o artefato.
- Artefato publicado: `Moku-Test-Windows-x64-331545697e30990f29310bd37bfc50e771b101b3`; tamanho 124.673.470 bytes; SHA-256 `5e43f5527f4d27ea52fbc06496cced8bf7da80627148c2dfb224bc0248358b3a`. O ZIP foi baixado e seu SHA-256 local conferiu com o digest do GitHub. O artefato expira em 12/01/2027 às 23:03:46 UTC.
- O ZIP contém exatamente um Setup: `Moku Test_0.16.0_x64-setup.exe` (124.937.576 bytes). O instalador foi extraído para distribuição direta; SHA-256 do `.exe`: `c25c05ddeae9d96fb20c67c3a19f72e918ed72de8c55aa02e0266a6d640124a3`.
- O build usou a branch `recovery/approved-28-port-extensions-reader-20261229` dos dois repositórios. O commit de configuração do workflow é `331545697e30990f29310bd37bfc50e771b101b3`.
- A Home continua derivada visualmente da #28, mas os testes automatizados não substituem inspeção manual no Windows. Ainda é necessário instalar e testar o Setup em perfil separado Moku Test, verificar Home/ActivityHeatmap, gerenciamento de extensões, fontes indisponíveis e fluxos de leitura/retomada.

**Próxima etapa:** validar manualmente o Setup Windows em perfil Moku Test isolado. Até essa validação, o build está aprovado tecnicamente pelo CI, mas a aceitação visual e funcional no Windows ainda está pendente.

## Regressões encontradas no teste Windows — 30/12/2026

O primeiro instalador de recuperação foi executado pelo usuário em ambiente Moku Test isolado. O servidor iniciou rapidamente e a Home/biblioteca renderizaram, mas o teste identificou:
- detalhe da obra falhando com `sql: expected 20 destination arguments in Scan, not 18`;
- nenhuma lista de capítulos carregando pelo caminho de fonte persistida;
- Popular Right Now sem resultados;
- engasgos de rolagem no fim da biblioteca.

O diagnóstico do cliente registrou 11/11 falhas em `ChaptersByStoredSource`, 52/62 chamadas de `PopularManga` com falha e uma carga primária de biblioteca que chegou a 89,2 segundos. O log do backend mostrou que o banco aberto tinha 20 colunas na tabela `media_sources`, enquanto o scanner gerado na base #28 espera 18. As colunas adicionais `repository_key` e `repository_name` foram adicionadas em versões posteriores.

### Correções em andamento no Tsunagu recovery

- Consultas de leitura, criação e atualização de `media_sources` agora projetam explicitamente as 18 colunas conhecidas pela base #28, sem `SELECT *` ou `RETURNING *`. Isso cobre a leitura direta de capítulos e o registro/atualização de resultados de busca e Popular.
- O teste de capítulos por fonte agora simula as duas colunas extras e verifica leitura por identidade, atualização e criação de uma linha de fonte nesse schema mais novo, além de validar que capítulos não vazam entre obras.
- `CountUnreadChaptersByMediaIDs` foi reescrita como consulta em conjuntos, evitando uma busca correlacionada repetida por capítulo. O cálculo mantém releases duplicadas, capítulos sem número e o escopo da fonte ativa. Não foi adicionada migration nem alterado schema.
- As consultas SQL e o código sqlc gerado foram atualizados juntos.

### Isolamento do instalador Windows

O pacote de correção usa a identidade `io.github.MokuProject.Moku.Test` e o nome `Moku Test`. O Moku normal usa a identidade separada `io.github.MokuProject.Moku`. Assim, a próxima instalação atualiza somente a instalação de teste usada na validação anterior, preservando o banco e a biblioteca desse perfil para reproduzir e verificar a correção real. Não instalar por cima do Moku normal.

### Validação pendente

- CI Tsunagu para o HEAD completo `a5368f21fd0b4681b11aab6df79cd9c09805c3d2`: run [52645124665](https://github.com/mYagoSec/Tsunagu/actions/runs/52645124665) em andamento na última consulta.
- Build Windows [52643696641](https://github.com/mYagoSec/Moku/actions/runs/52643696641) foi iniciado antes de a correção final SQL chegar ao Tsunagu; não distribuir nem testar esse artefato.
- A próxima build distribuível só deve ser gerada depois que CI do HEAD completo passar e confirmar o checkout da branch recovery atual.
- O engasgo visual da biblioteca e as falhas residuais de fontes Popular ainda precisam ser reavaliados no novo instalador. A instrumentação mostrou consultas de métricas de biblioteca com custo elevado; não se deve declarar o scroll corrigido sem um novo teste real no Windows.
