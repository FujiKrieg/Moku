# Catálogo de funcionalidades — reconstrução limpa Moku + Tsunagu

**Atualizado:** 31/12/2026  
**Objetivo:** reunir, por prioridade, os ajustes desejados na base oficial 0.17, os recursos próprios já implementados no fork antigo, as regressões/perdas candidatas e as funcionalidades futuras.  
**Regra:** este catálogo é um inventário de requisitos, não uma autorização para implementar tudo cegamente. Antes de reconstruir, verificar se o recurso já existe e funciona na base oficial.

## 1. Prioridades e estados

**P0 — bloqueador:** estabilidade de leitura, identidade/proveniência, segurança de dados e validação da base limpa.  
**P1 — produto essencial:** idiomas, Sources, Biblioteca, capítulos, pesquisa, migração e recursos próprios centrais.  
**P2 — diferencial e qualidade operacional:** Home, automação, integrações, diagnósticos e experiência.  
**P3 — futuro opcional:** tradução, upscale, cache avançado, notificações e ideias sem especificação final.

Estados:
- **Nativo 0.17 — verificar:** deve vir na base; não reconstruir sem demonstrar lacuna.
- **Implementado no fork antigo — reavaliar:** há evidência de implementação; comparar e recuperar seletivamente.
- **Perda/regressão candidata — investigar:** há relato, mas a ausência atual ainda precisa de prova.
- **Futuro não implementado — planejar:** aparece como roadmap ou ideia.
- **Preservação explícita:** não substituir pelo comportamento upstream.
- **Pendente de decisão:** consultar o usuário quando a frente chegar.

## 2. Correções/alterações desejadas no Moku 0.17

| ID | Prioridade | Item | Requisito e aceite | Evidência |
|---|---|---|---|---|
| R-01 | P0 | Rollback/replay de páginas | Long Strip e demais modos não podem reapresentar páginas antigas durante append, carregamento, trim, scroll reverso/frente ou transição de capítulo. Sequência monotônica. | Usuário relata rollback ainda presente no Setup 0.17.3; causa não identificada. |
| R-02 | P0 | Seleção de página física | Selecionar 18/40 abre a página física solicitada, inclusive em Double com spread deslocado/offset. O viewer pode exibir o spread que contém a página, sem trocar o alvo selecionado. | Problema já relatado no leitor 0.17 e ajuste de código antigo ainda sem aceite manual. |
| R-03 | P0 | Borda entre capítulos | Próximo/anterior e transição automática carregam o capítulo correto, sem repetição; seleção manual de capítulo começa na página 1; retorno pela borda usa o fim válido do capítulo anterior. | Alterações antigas no candidato 0.17.3 precisam ser reavaliadas sobre base limpa. |
| R-04 | P0 | Novels: progresso e retomada | Retomar o chapter ID exato e o progresso atual; cache atual prevalece sobre snapshot obsoleto; variantes com mesmo número não podem selecionar uma à outra. | Alterações antigas do reader port não aceitas funcionalmente ainda. |
| R-05 | P0 | Fechamento e flush | Fechar normalmente e por Alt+F4 deve persistir progresso/histórico antes de destruir a WebView, respeitando confirmação/preferência de fechamento. | Close handler foi alterado no candidato antigo; reproduzir no clean base. |
| R-06 | P0 | Barra inferior e controles | Barra de progresso/seeking fica completa e correta em janela maximizada, restaurada e redimensionada, inclusive readerContainerized; não salta página/capítulo. | Relatos e testes pendentes na build antiga. |
| R-07 | P1 | Fit modes Double | Width, Height, Screen/Fill e Original devem ter semântica distinta e overflow/scroll no eixo correto. Preservar Fit Original próprio somente se continuar superior e desejado. | Port antigo restaurou Width/Height/Screen, mas não houve teste manual. |
| R-08 | P1 | Idioma e origem no leitor | Cabeçalho, erro, capítulo, páginas, progresso e retomada mostram a variante efetivamente aberta, não apenas a fonte preferida. | Requisito multilíngue ativo. |
| R-09 | P1 | Progresso por obra e capítulo | Indicadores separados no detalhe; cada um associado à variante/capítulo correto. | Comportamento aprovado no teste do upstream 0.17; conferir no clean base. |
| R-10 | P1 | Capítulos alternativos | Agrupar capítulos lógicos, mostrar quantidade, expandir e escolher a versão exata; idioma/origem visíveis em cada alternativa. | Aprovado pelo usuário no upstream 0.17. |
| R-11 | P1 | EN explícito e ALL correto | EN é idioma de primeira classe; ALL não significa EN e não pode esconder inglês. | Descoberta de EN/ALL foi considerada confusa no teste upstream. |
| R-12 | P1 | Biblioteca independente por variante | Salvar obra PT-BR, EN e/ou ALL pode criar entradas independentes; salvar uma variante não marca outra como salva; estados sobrevivem à reinicialização. | Comportamento aprovado no upstream 0.17; teste ponta a ponta ainda necessário. |

### Protocolo de diagnóstico obrigatório para R-01

Antes de portar qualquer patch de leitor antigo, testar a base oficial sem adaptações:
1. Single e Double com capítulos curtos/longos e spreads deslocados.
2. Long Strip com pelo menos quatro capítulos, auto-append e trim repetido.
3. Scroll para trás/frente enquanto capítulos/páginas carregam e durante trim.
4. Cruzar bordas de capítulo para frente e para trás várias vezes.
5. Seek, pause, resume, troca manual de capítulo e retomada.
6. Repetir com cache frio e quente.
7. Comparar a base limpa com as mudanças do leitor antigo para identificar a primeira divergência que provoca rollback.

Se o rollback existir na base oficial, corrigir a causa na nova linhagem com patch mínimo e teste de regressão. Se não existir, identificar qual adaptação antiga o introduziu e não importar essa mudança.

## 3. Idiomas, Sources e identidade — requisito prioritário

| ID | Prioridade | Item | Requisito e aceite |
|---|---|---|---|
| L-01 | P0 | Identidade exata de variante | Repositório, extensão, Source, variante, obra, capítulo e progresso acompanham busca → ficha → Biblioteca → leitor → retomada → backup/Sync. |
| L-02 | P0 | Biblioteca independente por idioma | PT-BR e EN são variantes independentes; ALL pode ser salvo como entrada agregada própria, sem misturar os estados. |
| L-03 | P0 | Proveniência | Guardar origem da obra após remover/arquivar extensão; origem sem prova permanece “não registrada”, nunca inferida por título. |
| L-04 | P1 | Preferência global | Botão de idioma na barra de Extensions, junto aos botões de saúde/diagnóstico. Preferências ordenadas, inicialmente PT-BR e depois EN; ativar/desativar/reordenar e permitir outros idiomas. |
| L-05 | P1 | Configuração automática | Tentar aplicar a preferência global nas extensões que oferecem configuração nativa de idioma. Não inventar filtro/configuração em extensão que não suporta. |
| L-06 | P1 | Configuração individual | Engrenagem ao lado de cada extensão abre suas configurações. Override individual deve ser preservado e sua precedência em relação à preferência global precisa ser clara. |
| L-07 | P1 | Language=PT-BR/EN | PT-BR mostra somente PT-BR; EN mostra somente EN. Idioma real deve ser obtido da variante/capacidade da extensão, não inferido do nome. |
| L-08 | P1 | Language=ALL | ALL é opção agregada própria e mostra **todas as linguagens disponíveis** na Source, inclusive idiomas fora da preferência global. A preferência global não restringe ALL. |
| L-09 | P1 | ALL técnico vs filtro ALL | Distinguir o filtro agregado ALL de metadado técnico literal lang=all ou de idioma desconhecido informado pela extensão. |
| L-10 | P1 | Rótulos reais | Mostrar extensão + idioma, por exemplo “XComic · PT-BR” ou “XComic · EN”, na Source, ficha e alternativas de capítulo. Rótulo acompanha a variante ativa. |
| L-11 | P1 | Fontes multilíngues genéricas | Basear-se nos filtros/capacidades reais, sem exceções especiais para Manga Ball, XComic, MangaDex ou Nyad; não duplicar artificialmente a mesma resposta em dois idiomas. |
| L-12 | P1 | Sources com obras salvas | Extensões instaladas com obras devem aparecer automaticamente e permitir navegar pelas obras sem abrir uma a uma para revelar o conteúdo. |
| L-13 | P1 | Menu de contexto | Preservar a ideia de ações por botão direito aprovada no upstream, mas inventariar opções e confirmar as ações desejadas antes de implementar. |

**Contrato de preferência:** padrão inicial PT-BR → EN; a preferência define prioridade e tentativa de configuração automática. A escolha explícita ALL mostra todas as linguagens que a Source disponibiliza. Nunca esconder EN dentro de ALL nem reduzir ALL a apenas PT-BR+EN.

## 4. Recursos próprios já implementados no fork antigo

A nova base deve verificar cada item contra o upstream. Quando já existir e funcionar, manter o nativo; quando faltar, reconstruir o comportamento aprovado; quando o código antigo tiver defeito, reimplementar em vez de copiar cegamente.

### 4.1 Global Search, Source e Tags

| ID | Prioridade | Recurso | Comportamento a preservar/reconstruir |
|---|---|---|---|
| S-01 | P1 | Global Search agrupada por fonte | Trilhos independentes por Source, resultados progressivos, capas, filtros, paginação e navegação para ficha. **Não substituir pela Global Search oficial**, considerada inferior pelo usuário. |
| S-02 | P1 | Primeira página completa | Mostrar todos os resultados já retornados na primeira página da fonte; não aplicar limite visual arbitrário de seis itens. Paginação seguinte continua progressiva. |
| S-03 | P1 | Busca com sessão/restauração | Ao abrir obra e voltar, restaurar consulta, resultados, cursores, filtros, expansão e posição sem refetch desnecessário. |
| S-04 | P1 | Trilhos horizontais | Scroll independente por fonte com trackpad, barra, teclado e drag; arraste não pode disparar clique acidental. |
| S-05 | P1 | Ocultar fontes vazias | Filtro só de apresentação: fontes vazias/erro podem ser ocultadas; estado não é apagado nem consulta refeita ao alternar. |
| S-06 | P1 | Filtros nativos e Tags | Filtros Source com grupos aninhados; Tag usa filtros nativos quando existem e fallback quando a extensão não oferece filtros. Não inventar capacidades. |
| S-07 | P1 | Preferências independentes por área | Participação no Popular não altera Global Search; participação na Global Search não altera Popular; Tags não herda exclusões indevidas. |
| S-08 | P1 | Concorrência e cancelamento | Limitar fan-out por fonte, cancelar consultas obsoletas e apresentar fontes rápidas sem esperar fontes lentas. |
| S-09 | P1 | Quick Add | Resolver identidade por extensão + Source entry; verificar que a obra corresponde; escolher pasta antes de salvar; Cancelar não grava. |
| S-10 | P2 | Progresso e scroll | Indicar carregamento, posição/quantidade restante e estado por fonte onde solicitado. |

### 4.2 Popular Right Now

| ID | Prioridade | Recurso | Comportamento a preservar/reconstruir |
|---|---|---|---|
| P-01 | P1 | Popular próprio | O usuário considera a mistura/diversidade do fork melhor que o upstream. |
| P-02 | P1 | Shuffle/Revert | Shuffle e retorno à ordem original sem duplicação ou perda de paginação. |
| P-03 | P1 | Snapshot/freeze | Voltar da ficha sem refazer fila, perder scroll ou resetar resultados. |
| P-04 | P1 | Fontes independentes | Filtros do Popular não afetam Global Search e vice-versa. |
| P-05 | P1 | Carregamento progressivo | Não mostrar “0 sources” prematuramente; primeira fileira/capas aparecem sem aguardar todas as fontes; limitar concorrência. |
| P-06 | P2 | Cache e prioridade de capas | Reutilizar snapshots/capas; priorizar apenas as primeiras capas visíveis; cancelar trabalho obsoleto; medir cold/warm. |

### 4.3 Biblioteca, pastas, capas e detalhe

| ID | Prioridade | Recurso | Comportamento a preservar/reconstruir |
|---|---|---|---|
| B-01 | P1 | Pastas | Pastas aninhadas, seletor/gerenciamento, ordenação, filtros, seleção múltipla e ações em lote. |
| B-02 | P1 | In Library | Abre janela de gerenciamento com obra e pastas selecionadas; permite adicionar/remover em pastas; não é toggle imediato. |
| B-03 | P1 | Quick Add/Save destination | Escolha explícita de pasta ou Saved/All; cancelamento/Escape não salva; feedback informa obra e pasta exata. |
| B-04 | P1 | Membership | Adicionar/remover pasta sem duplicar a obra ou mudar identidade. |
| B-05 | P1 | Capas personalizadas | Edição/override personalizado e busca global de capa; escolher imagem não muda origem, identidade ou capítulos. |
| B-06 | P1 | Capa imediata no detalhe | Reutilizar capa carregada/cacheada na Biblioteca; sem quadro vazio/refetch quando cache válido existe. |
| B-07 | P1 | Cache/hidratação | Não recarregar capas sem invalidação; conteúdo útil aparece progressivamente. |
| B-08 | P1 | Várias fontes por obra | Manter fontes/variantes anexadas, prioridade explícita e capítulos associados à fonte exata. |
| B-09 | P1 | Lacunas de capítulos | Mostrar total e intervalos ausentes; especiais, decimais e duplicações de scanlator não geram falsos positivos. |
| B-10 | P1 | Progresso de obra/capítulo | Indicadores separados e vinculados à variante/capítulo correto. |
| B-11 | P2 | Scroll horizontal/posição | Manter scrollbar/posição perceptível e avaliar scroll lateral se a experiência final ainda precisar. |

### 4.4 Migração individual e em lote

| ID | Prioridade | Recurso | Comportamento a preservar/reconstruir |
|---|---|---|---|
| M-01 | P1 | Migrar individual | Ação visível na ficha; pesquisa global pelo título em fontes/variantes elegíveis sem exigir Source inicial. |
| M-02 | P1 | Show entry | Inspecionar candidata e, ao voltar, restaurar consulta, resultados, filtros e posição. |
| M-03 | P1 | Migrate | Efetivar troca somente após escolha/confirm; distinguir de Merge titles e de anexar outra fonte. |
| M-04 | P1 | Migração em lote | Seleção manual, revisão, exclusões, retomada e estado preservados. |
| M-05 | P1 | Transferir leitura | Preservar progresso/bookmarks mapeáveis; avisar sobre dados não mapeados; não migrar só pelo título. |

### 4.5 Home e experiência

| ID | Prioridade | Recurso | Comportamento a preservar/reconstruir |
|---|---|---|---|
| H-01 | P2 | Home Highlights | Até 10 destaques e 5 pins; feeds Last read, Latest added, Popular Now por Source selecionável, Random, Most read e biblioteca/pasta. |
| H-02 | P2 | Descrição/sinopse | Descrição Markdown do destaque usando cache; ausência não bloqueia first paint nem deixa lacuna. |
| H-03 | P2 | Ambiência | Off/Home/Home+Preview/All title pages, padrão Home; capa cacheada, blur/scrim e cor dominante com cache; sem wallpaper global. |
| H-04 | P2 | Heatmap | Atividade por dia/mês/ano com detalhes e proporção visual adequada. |
| H-05 | P2 | Recent Activity/History | Feed de atividade, histórico e estatísticas de leitura. |
| H-06 | P2 | Configuração/refresh Home | Configurar feeds/pins; TTL, dedupe, stale-while-revalidate, concorrência limitada; sem fan-out bloqueante ao abrir Home. |
| H-07 | P2 | Home responsiva | Janela normal/ultrawide, zoom 100/125/150%, max/restored sem scroll aninhado indesejado. |
| H-08 | P2/Pendente | Recent Activity compacto | Alternativa compacta/horizontal sugerida; confirmar design/protótipo antes. |

### 4.6 Extensions, repositórios e fontes

| ID | Prioridade | Recurso | Comportamento a preservar/reconstruir |
|---|---|---|---|
| E-01 | P1 | Repositórios | Adicionar, sync, atualizar, arquivar e reativar; falha de rede não apaga catálogo válido. |
| E-02 | P1 | Ciclo de extensão | Instalar, atualizar, desinstalar, instalar arquivo/sideload; falha não deixa estado fantasma. |
| E-03 | P1 | Configuração individual | Engrenagem/config por extensão; cookies e preferências isolados. |
| E-04 | P1 | Credenciais | Avisar quando extensão exigir e-mail, usuário, senha, token, cookie ou login; segredos não entram em logs. |
| E-05 | P1 | Extension Health | Verificação individual/todas, estado, timestamp e erro sanitizado; health check simples não certifica capítulos/leitura. |
| E-06 | P1 | Extensões com obras salvas | Listar Source e acervo sem abrir cada extensão; contagens não devem bloquear catálogo. |
| E-07 | P1 | Origem após remoção | Mostrar nome/repositório mesmo se extensão não instalada; marcar removed/not installed. |
| E-08 | P1 | Identidade multi-repositório | Mesmo packageName/sourceId em repos diferentes coexistem em DB/API/cache/artefato/locks/sandbox/preferências/Sync. |
| E-09 | P2 | Índice externo/versão/assinatura | Suporte a listas externas, versionCode e verificação adequada, após comparar com base oficial. |
| E-10 | P2 | FlareSolverr | Managed/External; reutilizar serviço externo só após verificar; nunca encerrar processo não possuído; readiness não bloqueia interface indefinidamente. |
| E-11 | P2 | Diagnósticos | Painel fácil de localizar, métricas úteis e dados sanitizados. |
| E-12 | P2 | Indicadores de scroll | Indicadores de posição/quantidade em Extensions, Source, Tags e listas onde solicitado. |

### 4.7 Reader e formatos próprios

O reader e o suporte a novels já existem de alguma forma no upstream 0.17; não reconstruir o leitor inteiro por padrão.

| ID | Prioridade | Recurso antigo | Tratamento |
|---|---|---|---|
| RD-01 | P1 | Reader presets | Verificar equivalência nativa; reconstruir presets apenas se lacuna confirmada. |
| RD-02 | P1 | Fit Original próprio | Preservar sizing nativo por página se o usuário continuar preferindo. |
| RD-03 | P1 | Page normalization opcional | OFF por padrão; preservar proporção/qualidade e testar visualmente. |
| RD-04 | P1 | Long Strip bounded window/guards | Reavaliar do zero; não importar implementation que cause rollback. |
| RD-05 | P1 | Novels | Manter suporte onde fonte/base oferecer, especialmente fontes PT-BR. |
| RD-06 | P1 | Proveniência no Reader | Cabeçalho/erro mostra Source/idioma do capítulo efetivo. |

### 4.8 Downloads, automação, tracking, backup e Sync

| ID | Prioridade | Recurso | Comportamento a preservar/reconstruir |
|---|---|---|---|
| D-01 | P1 | Downloads | Fila, pausa/retomada, histórico e exportação CBZ; não remover área Downloads. |
| D-02 | P2 | Automação por obra | Atualizar/baixar/apagar conforme regras por obra, com agendamento histórico de 10 min; não disputar recursos com leitura. |
| D-03 | P2 | Tracking | AniList e MyAnimeList, incluindo importação existente. |
| D-04 | P2 | Discord Rich Presence | Estado de leitura/obra, desligável/configurável. |
| D-05 | P1 | .mokubackup | Backup completo de biblioteca, fontes, variantes, capas, repos, preferências e hashes. |
| D-06 | P1 | .mokuext | Pacote separado de repositórios/extensões/binários/hashes; código executável deve ser validado. |
| D-07 | P1 | .tachibk | Compatibilidade Mihon/Suwayomi, incluindo posição, progresso, histórico e bookmarks no escopo suportado. |
| D-08 | P1 | Restore sem extensão | Obras/capítulos salvos permanecem acessíveis quando extensão ausente. |
| D-09 | P1 | Religar origem | Candidatas por identidade verificável + confirmação; nunca relink por título/ID ambíguo. |
| D-10 | P1 | Moku Sync | Preservar V1; desenvolver V2 com identity por repo/variante e negociação bidirecional. |
| D-11 | P2 | Diagnóstico/performance | Métricas de Library, Reader, Sources, cache, SQLite, sandbox e Windows scaling com retenção limitada. |

## 5. Recursos perdidos/regredidos — candidatos que precisam de prova

**Nenhum item abaixo está declarado como perdido confirmado.** São prioridades de comparação com o código antigo, commits e base limpa.

| ID | Prioridade | Candidato | Evidência histórica | Como confirmar |
|---|---|---|---|---|
| LOST-01 | P0 | Rollback no Long Strip/Reader | Usuário relata rollback ainda no Setup 0.17.3, apesar dos ajustes. | Primeiro reproduzir na base oficial limpa; depois comparar commits antigos. |
| LOST-02 | P0 | Seletor físico 18/40 | Selecionar página poderia abrir vizinha em Double. | Single/Double/offset/spread deslocado, valor digitado vs página física. |
| LOST-03 | P0 | Progresso/retomada | Histórico de variante errada, progresso stale em novels e flush ao fechar. | Chapter ID exato, variants com mesmo número, cold/warm, fechar/abrir/Sync. |
| LOST-04 | P1 | Home erro 500/retry | Houve histórico de renderização/retry; teste posterior relatou Home normal. | Comparar UI atual e reproduzir antes de chamar perda. |
| LOST-05 | P1 | Library grande/scroll | Relatos de primeira carga lenta, scroll irregular e capas que recarregam. | Dataset sintético representativo, cold/warm, medir SQL, hydrate, imagem e scroll. |
| LOST-06 | P1 | Capa imediata no detalhe | Capa já cacheada não aparecia imediatamente ou refetchava. | Library → detalhe com cache quente, sem quadro vazio/refetch desnecessário. |
| LOST-07 | P1 | Extensions/obras salvas | Lista/contagem lenta; obras salvas às vezes só aparecem depois de abrir Source. | Startup com obras de várias extensões; verificar lista antes de abrir cada Source. |
| LOST-08 | P1 | Search/Popular ao voltar | Resultados, fila e scroll podiam reiniciar ao voltar da ficha. | Abrir detalhe e Back, validar snapshot/filtros/posição. |
| LOST-09 | P1 | PT-BR/EN/ALL mismatch | Nome/idioma/Source ID nem sempre correspondiam à variante real. | Trace completo busca → ficha → Library → capítulo → Reader → progress. |
| LOST-10 | P1 | Atualizar capítulos | Auditoria antiga identificou caminho que relia SQLite sem consultar a fonte. | Mock da fonte com novo capítulo; verificar chamada real e erro explícito. |
| LOST-11 | P1 | Quick Add/Migration | Quick Add já teve HTTP 404; migração individual era difícil de encontrar, depois recebeu melhorias. | Salvar pela busca/ficha, cancelar, escolher pasta, migrar individual/lote. |
| LOST-12 | P1 | Backup posição/histórico | Auditoria antiga encontrou campos de página/histórico não exportados em certas versões .tachibk. | Round-trip em fixtures com páginas, progresso, history, bookmarks e categorias. |
| LOST-13 | P1 | Proveniência/repo duplicates | ADR/auditorias apontaram relink por packageName e coexistência incompleta. | Dois repos publicam package/source/external IDs iguais; instalar/usar/backup/sync isolado. |
| LOST-14 | P2 | Popular lento/linhas/capas | Relatos de “0 sources”, primeira/segunda/terceira fileira lenta e snapshots perdidos. | Pool fixo de Sources; first result/card/cover/rows e cold/warm. |
| LOST-15 | P2 | FlareSolverr conflito | Histórico de conflito porta 8191 e serviço externo. | Managed/External, porta ocupada por serviço desconhecido, nunca matar processo alheio. |
| LOST-16 | P2 | Home zoom/Activity | Heatmap grande, Recent Activity comprimido e scroll indesejado. | Normal/ultrawide, zoom 100/125/150 e janela restaurada. |
| LOST-17 | P2 | Scrollbar/posição | Usuário pediu indicador em Search, Popular, Sources, Tags, Recent e Downloads. | Inspecionar navegabilidade mouse/trackpad/teclado e posição visível. |
| LOST-18 | P2 | Diagnósticos difícil de achar | Usuário não encontrou entrada do painel. | Testar descoberta e navegação após base limpa. |

Classificações permitidas: relatado, reproduzido, presente no código antigo, ausente na nova base, perda confirmada, mantido nativamente, corrigido e aceito. Só usar “perda confirmada” após prova.

## 6. Futuro ainda não implementado ou sem especificação final

| ID | Prioridade | Item | Pré-condições |
|---|---|---|---|
| FUT-01 | P3 | Tradução opcional de capítulos | Preservar original, alternar/comparar e cache por obra/capítulo/variante/idioma/versão; definir provedor e privacidade. |
| FUT-02 | P3 | Upscale de páginas | Nunca sobrescrever original; cache por modelo/parâmetros; OFF por padrão; não bloquear navegação. |
| FUT-03 | P3 | Preparar capítulos em background | Definir se é preload, cache ou download; cancelar e limitar concorrência. |
| FUT-04 | P3 | Cache de páginas em disco | Avaliar releitura/offline, espaço e I/O, especialmente HD externo. |
| FUT-05 | P2/Pendente | Prévia flutuante com progresso/mais rapidez | Manter atual primeiro; especificar e obter aprovação antes de redesign. |
| FUT-06 | P2/Pendente | Menu de contexto direito | Inventariar menus/ações e perguntar quais interessam; não confundir com gear ou preview. |
| FUT-07 | P2/Pendente | Scroll horizontal da Biblioteca | Só se a experiência da nova base ainda precisar. |
| FUT-08 | P2/Pendente | Recent Activity compacto/horizontal | Prototipar e confirmar visual antes de implementar. |
| FUT-09 | P3 | Notificações Windows | Só se o usuário confirmar necessidade. |
| FUT-10 | P3 | Novos provedores de tracking | Auditar interesse; AniList e MAL são os já usados. |
| FUT-11 | P2 | UI em PT-BR | Auditoria antiga marcava tradução ausente; verificar nativo 0.17 e fechar escopo se faltar. |

## 7. Não copiar/reabrir automaticamente

- Global Search do upstream para substituir a do fork.
- Edição/override de capas do fork.
- Migration e seu fluxo individual/em lote.
- In Library e folder picker, que devem continuar como gerenciamento explícito.
- Popular Right Now do upstream como substituto da versão própria.
- Wallpaper/ambience global fora do escopo aprovado da Home.
- Anime na interface principal sem nova decisão.
- OPDS, KOReader Sync e multiusuário servidor, que não são prioridades desktop.
- Nenhuma ação de menu direito sem inventário/decisão.

## 8. Fontes documentais

UPSTREAM_017_USER_ACCEPTANCE_2026-12-30.md; UPSTREAM_017_INTEGRATION_REVIEW_2026-12-30.md; EXTENSION_PORTABILITY_AND_MULTILINGUAL_SOURCE_PLAN_2026-12-30.md; ADR-0001 e sua versão Tsunagu arquivada; as três auditorias completas; USER_FEEDBACK_AND_REMEDIATION_ARCHIVE_2026-12-20.md; feedback/contexto arquivados; READER_NAVIGATION_REGRESSION_2026-12-30.md; READER_RELIABILITY_CONTINUITY_2026-12-29.md.

O catálogo deve ser refinado por comparação com commits, código e aceites. A memória humana do usuário não é a única fonte.


## 9. Requisitos transversais adicionais encontrados nas auditorias

| ID | Prioridade | Área | Requisito |
|---|---|---|---|
| X-01 | P1 | Segurança de capas | Proxy de capas valida destino e scheme; rejeitar loopback, rede privada e endpoints internos sem autorização; não transformar URL local inválida em HTTPS/porta errada. Testar URLs antigas persistidas e fontes externas. |
| X-02 | P1 | Integridade de cache de capa | Manter capa anterior até nova estar pronta; associar capa à obra correta; não sobrescrever override personalizado quando a origem muda; falha de URL não deve deixar a ficha vazia. |
| X-03 | P1 | Startup/readiness | Backend, sandbox, inspeção de extensões e aquecimento de capas não devem bloquear indefinidamente o uso da interface. Reutilizar inspeção quando artefato não mudou; readiness deve reportar estágios reais e permitir conteúdo progressivo. |
| X-04 | P1 | Concorrência e responsividade | Tarefas de fundo cedem recursos para leitura, navegação e ações interativas; limites por fonte, cancelamento de trabalho obsoleto e ausência de fan-out ilimitado. Medir antes/depois. |
| X-05 | P1 | Acessibilidade de menus | Menus de contexto/submenus, Quick Add e configurações de extensão devem suportar foco inicial, setas/Home/End, Escape, ciclo de Tab quando modal, nomes acessíveis e retorno do foco ao acionador. |
| X-06 | P1 | Acessibilidade de controles | Toggles e botões de ícone têm nome/estado anunciável, foco visível e interação por teclado. Testar zoom 125/150% e janela estreita. |
| X-07 | P2 | Diagnósticos e privacidade | Logs e medições devem permitir localizar fases de startup, Reader, Library, Sources, SQLite, sandbox e rede sem registrar termos de busca, IDs de obra, URL privada, cookies, tokens ou credenciais. |
| X-08 | P2 | Progresso de carregamento | Distinguir carregando, vazio, indisponível, erro, cancelado e resultado parcial; não mostrar “0 sources” antes de concluir o estado de carregamento. |

Estes itens são transversais: devem ser verificados na base limpa e reaplicados apenas se houver uma lacuna real. Parte deles já foi implementada e testada no fork antigo; o catálogo não presume que estejam ausentes nem que os patches antigos possam ser copiados sem revisão.
