# Matriz de aceitação — base oficial limpa Moku 0.17.0 + Tsunagu 0.10.0

**Status:** gate obrigatório antes de qualquer adaptação ou reconstrução de funcionalidade própria.  
**Moku oficial:** 6f758488e7a35f3d4c73833fbff3936e0e3f180b.  
**Tsunagu oficial:** d96c6b3d7870b5c2ce3eb73903a866d5794f537c.

## 1. Build, isolamento e integração

| ID | Cenário | Critério de aceite |
|---|---|---|
| BASE-01 | Compilar Moku sem alterações funcionais | Diagnósticos, testes e build passam; SHA exato fica registrado. |
| BASE-02 | Compilar Tsunagu backend e sandbox | Build/testes passam e runtime Java está disponível; SHA exato fica registrado. |
| BASE-03 | Integrar os SHAs fixos | Moku inicia Tsunagu, readiness real é reportada e falhas são visíveis/recuperáveis. |
| BASE-04 | Setup Windows x64 | Gerado; manifesto, versão e SHA-256 conferidos. |
| BASE-05 | Instalar lado a lado | Nova identidade, diretórios e atalhos não sobrescrevem Moku normal nem Moku Test 0.17.3 antigo. |
| BASE-06 | Abrir/fechar/reabrir | Startup, shutdown, readiness e persistência básica funcionam em perfil isolado. |
| BASE-07 | Separação de dados | Nenhum banco/AppData antigo é aberto ou migrado automaticamente. |

## 2. Reader — prioridade P0

| ID | Cenário | Critério de aceite |
|---|---|---|
| READ-01 | Single: abrir, virar, seek, próxima/anterior | Página esperada é exibida; não há salto nem repetição inesperada. |
| READ-02 | Double: spreads normais/deslocados, offset e seek 18/40 | Página física selecionada é preservada; viewer mostra o spread correto sem substituir o alvo por vizinho. |
| READ-03 | Long Strip com pelo menos quatro capítulos | Auto-append e trim contínuos; nenhuma página antiga reaparece. |
| READ-04 | Scroll para trás/frente durante carregamento e trim | Anchor visual estável; não há rollback/replay nem salto de capítulo. |
| READ-05 | Transição manual e automática de capítulo | Capítulo selecionado manualmente começa na página 1; navegação pela borda usa início/fim corretos. |
| READ-06 | Repetir navegação com cache frio e quente | Sequência física monotônica nos dois casos; não há regressão ao repetir o cenário. |
| READ-07 | Novels paginados e roláveis | Páginas/colunas corretas; capítulos não se misturam nem mudam de posição inesperadamente. |
| READ-08 | Retomar novel/capítulo | Recupera chapter ID, Source e progresso exatos; snapshot stale não vence dado atual. |
| READ-09 | Fechamento normal e Alt+F4 | Progresso/histórico é persistido antes do encerramento efetivo. |
| READ-10 | Fit Width/Height/Screen/Original | Modos distintos e coerentes; overflow/scroll e bordas continuam acessíveis. |
| READ-11 | Barra inferior em janela maximizada/restaurada/redimensionada | Controles completos, sem sobreposição e com página/capítulo corretos. |
| READ-12 | Animações oficiais PageTurn e comportamento base | Comportamento original é preservado sem adaptação que cause regressão. |

**Condição especial:** qualquer rollback reproduzido mantém a Fase 1/2 bloqueada, mesmo com todos os testes automatizados verdes.

## 3. Backend, sandbox, extensões e conteúdo

| ID | Cenário | Critério de aceite |
|---|---|---|
| SRC-01 | Startup JVM e catálogo instalado | Estado READY verdadeiro; falha por extensão identificável; sem bloqueio indefinido. |
| SRC-02 | Pesquisa por Source | Resposta corresponde à extensão e Source solicitadas. |
| SRC-03 | Filtros nativos e Tags fallback | Filtros reais funcionam; fonte sem filtro não recebe capacidade inventada. |
| SRC-04 | Extensão que exige credencial | Solicita configuração claramente; segredos nunca aparecem em logs exportados. |
| SRC-05 | Capítulos salvos com extensão ausente | Lista local aparece; conteúdo baixado continua acessível. |
| SRC-06 | Página que exige Referer/cookie | Cabeçalhos e sessão da extensão correta são usados; página correta é exibida. |
| SRC-07 | Conteúdo prioritário | Manga, manhwa, HQ e comics abrem capítulos reais; novels são cobertos quando há fonte de teste. |

## 4. Idiomas e identidade nativos

| ID | Cenário | Critério de aceite |
|---|---|---|
| LANG-01 | Source que disponibiliza PT-BR, EN, ALL e outros idiomas | Opções são identificadas sem esconder inglês. |
| LANG-02 | Filtro PT-BR | Só variantes PT-BR aparecem e o conteúdo é efetivamente português quando assim identificado pela fonte. |
| LANG-03 | Filtro EN | Só variantes EN aparecem e a opção não fica escondida sob ALL. |
| LANG-04 | Filtro ALL | Todas as linguagens oferecidas pela Source aparecem, inclusive idiomas fora da preferência padrão. |
| LANG-05 | Extensão sem configuração nativa de idioma | Moku não inventa configuração nem duplica/rotula resultado sem metadado real. |
| LANG-06 | Obra com alternativas de capítulo | Alternativas mantêm Source/idioma exatos e abrem a versão escolhida. |
| LANG-07 | Obra salva em duas variantes | Estado salvo e progresso são independentes por variante, se essa semântica estiver presente na base; qualquer limitação é registrada antes de corrigir. |

## 5. Biblioteca, detalhe e desempenho

| ID | Cenário | Critério de aceite |
|---|---|---|
| LIB-01 | Biblioteca pequena e grande, cache frio/quente | Conteúdo útil aparece progressivamente; tempos, volume e condições ficam registrados. |
| LIB-02 | Scroll para baixo e para cima repetidamente | Posição estável; capas não recarregam sem invalidação real. |
| LIB-03 | Biblioteca → detalhe com cache quente | Capa já resolvida aparece imediatamente, sem quadro vazio/refetch desnecessário. |
| LIB-04 | Pastas, filtros e ordenação nativos | Funcionalidades disponíveis são documentadas; não reconstruir sem necessidade. |
| LIB-05 | Abrir detalhe e voltar | Estado de navegação e dados que continuam válidos são preservados. |
| LIB-06 | Medição de performance | Baseline cold/warm, primeira resposta e conclusão são registrados; sem metas inventadas. |

## 6. Backup, restore e Sync básicos

| ID | Cenário | Critério de aceite |
|---|---|---|
| DATA-01 | Criar/restaurar em cópias sintéticas | IDs e relacionamentos são preservados; contagens conferidas. |
| DATA-02 | Extensão ausente no restore | Obra/capítulos persistidos continuam acessíveis, com origem desconhecida quando não verificável. |
| DATA-03 | Exportar/importar posição e histórico | Página, progresso, bookmarks e history que o formato promete são preservados. |
| DATA-04 | Sync V1 | Fluxo legado não é quebrado por novas identidades. |
| DATA-05 | Dados ambíguos | Não escolher repositório ou variante por título/nome/ID isolado; pedir associação explícita. |

## 7. Fechamento da base limpa

A base só será aceita quando:
- todos os P0 de Reader passarem em teste manual Windows;
- backend/sandbox, extensões e conteúdo de teste funcionarem;
- nenhum dado de instalação anterior tiver sido importado/alterado;
- Setup isolado tiver manifesto e checksum verificados;
- limitações nativas da 0.17 estiverem documentadas;
- o usuário aprovar a base antes da primeira reconstrução própria.

Se qualquer caso falhar, registrar sintomas, evidência, versão e cenário exato; permanecer na fase, corrigir a causa reproduzida e repetir a matriz afetada. Não importar patch antigo automaticamente.
