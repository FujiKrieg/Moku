# Plano mestre — nova linhagem limpa Moku + Tsunagu

**Revisão:** 31/12/2026  
**Estado:** planejamento corrigido conforme a ordem de prioridades confirmada pelo usuário. Nenhum novo repositório foi criado e nenhuma implementação funcional foi alterada nesta revisão.

## 1. Objetivo e bases fixas

Os documentos anteriores registraram como proposta de base os snapshots oficiais:

- **Moku v0.17.0:** `6f758488e7a35f3d4c73833fbff3936e0e3f180b`.
- **Tsunagu v0.10.0:** `d96c6b3d7870b5c2ce3eb73903a866d5794f537c`.

A explicação mais recente do usuário também descreve usar o baseline aprovado do próprio fork como base de desenvolvimento. Essas opções ainda não foram reconciliadas. **Não criar novos repositórios nem iniciar implementação até confirmar qual código será a base da nova linhagem.** O baseline Moku Test #28 é o marco para auditar perdas históricas; isso não o torna automaticamente a base de implementação.

Não usar `main`/HEAD móvel como ponto de partida. Os forks antigos continuam preservados como fonte de funcionalidades, código reutilizável, testes, documentação e decisões.

A reconstrução não significa reescrever os dois projetos inteiros. Significa manter a base escolhida reconhecível e reconstruir seletivamente cada recurso próprio, com contrato claro e teste próprio.

## 2. Regra central: inventariar antes de reconstruir

O documento [CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md](CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md) passa a ser a referência detalhada, item por item, das funcionalidades encontradas no código antigo.

A classificação de cada item deve distinguir:
- já existe e funciona no upstream 0.17;
- existe no fork antigo e deve ser preservado;
- existe parcialmente ou em componentes ainda não conectados à tela;
- precisa ser adaptado à arquitetura oficial;
- é uma ideia nova que ainda não foi implementada.

Não tratar uma funcionalidade como pronta só porque existe um componente ou arquivo. Confirmar o caminho completo de uso, persistência, integração com Tsunagu e comportamento na instalação Windows.

### Definições cronológicas obrigatórias

- **Preservada no baseline:** já existia na versão aprovada do nosso próprio fork.
- **Perdida no rollback:** foi implementada em uma versão posterior do nosso próprio fork e desapareceu quando voltamos ao baseline anterior.
- **Parcial/não aceita:** teve código ou protótipo, mas não chegou a funcionar integrada ou não foi aceita.
- **Futura:** nunca foi implementada em nenhuma versão histórica do nosso fork.
- **Nativa da base inicial:** já existe no código escolhido para a nova linhagem; é uma classificação separada.

Perdas do rollback são descobertas comparando SHAs e árvores do nosso próprio Moku/Tsunagu. A comparação com o upstream oficial é separada e só serve para evitar reconstruir o que a base de partida já oferece. Use `docs/FORK_ROLLBACK_FEATURE_AUDIT.md`; não use os SHAs oficiais para definir perdas históricas.

## 3. Ordem de desenvolvimento confirmada

### Etapa 0 — auditoria histórica do fork e reconhecimento da base escolhida

Primeiro concluir a auditoria histórica do baseline Moku Test #28 até as versões posteriores dos nossos forks, separando recursos preservados, perdidos no rollback, parciais e nunca implementados. Depois de confirmar qual código será a base de implementação, preparar um ambiente isolado dessa base e registrar o que já existe nativamente. O reconhecimento não é uma fila de correções herdadas dos forks antigos.

A base deve usar perfil, AppData, banco, diretórios, atalhos e identificador de aplicação próprios, sem compartilhar dados com as instalações existentes.

### Etapa 1 — idiomas, Sources e pequenos aprimoramentos das extensões

**Primeira prioridade funcional.**

1. Dar tratamento de primeira classe a PT-BR e EN.
2. Disponibilizar o filtro explícito PT-BR, EN e ALL.
3. Fazer ALL apresentar todos os idiomas existentes na Source, sem ser limitado pela preferência global.
4. Permitir configurar uma ordem global de idiomas, começando por PT-BR e EN.
5. Aplicar a preferência automaticamente apenas quando a extensão oferecer configuração nativa compatível.
6. Manter a configuração individual de cada extensão acessível pela engrenagem.
7. Terminar os aprimoramentos pequenos já solicitados na tela Extensions: catálogo de variantes completo, acesso às obras salvas por Source, configurações/credenciais claras, saúde das fontes e ações de repositório/instalação.
8. Garantir identidade exata de repositório, extensão, Source e variante, para que idioma e origem não se percam entre pesquisa, ficha, Biblioteca e leitor.

Não transformar essa etapa em uma reescrita ampla do sistema de extensões. A prioridade é fechar os poucos ajustes que ainda faltam sobre a fundação 0.17.

### Etapa 2 — backup, restauração e importação integral do Suwayomi

**Segunda prioridade funcional, imediatamente após idioma/extensões.**

O importador precisa trazer todas as obras que constam na biblioteca do arquivo Suwayomi `.tachibk`, mesmo quando a extensão ou o repositório original não estiver instalado no novo Moku.

Requisitos:
- não descartar uma obra comum por falta de extensão/repositório;
- manter obra, URL original, título, metadados, capa disponível, categorias/pastas, capítulos e estado de leitura;
- preservar marcadores, página exata e histórico diário quando esses campos estiverem presentes no arquivo;
- identificar idioma e origem por correspondência verificável com as Sources/variantes conhecidas;
- manter a origem não resolvida de forma explícita quando o arquivo não contiver informação suficiente;
- permitir associar uma origem posteriormente, com confirmação e sem adivinhação por título;
- evitar duplicações em importações repetidas;
- mostrar prévia, progresso e relatório por obra, incluindo avisos e itens que precisem de associação;
- não substituir ou apagar a biblioteca existente sem uma ação explícita.

O formato Suwayomi `.tachibk` não grava packageName nem chave de repositório por obra. Em alguns casos, idioma e origem exatos só podem ser resolvidos quando o Source ID do arquivo encontra uma variante instalada de forma única. Quando isso não for possível, a obra ainda deve ser importada e permanecer preservada como origem não resolvida — nunca ser descartada ou rotulada por suposição.

Depois do importador Suwayomi, validar também:
- exportar/importar o `.mokubackup` portátil;
- exportar/importar o pacote separado `.mokuext`;
- restaurar snapshots do banco;
- preservar identidade, configurações, fontes, variantes e dados de leitura;
- completar os campos do padrão Mihon/Suwayomi que o fork antigo ainda não aplicava, especialmente página exata e histórico.

### Etapa 3 — reconstrução das funcionalidades próprias

Depois das duas prioridades anteriores, usar o inventário detalhado e seguir as dependências:

1. identidade e ficha da obra, Sources, capítulos alternativos, marcadores e progresso;
2. Biblioteca, pastas, filtros, ordenação, capas e gerenciamento de obras;
3. Global Search, busca por Source, Tags, Quick Add e Popular Right Now;
4. Home, Hero, descrições, tags, pins, ambiência, atividade e histórico;
5. migração individual e em lote;
6. leitor de manga e suporte a novels;
7. downloads, automações, tracking, Discord Rich Presence, Sync e diagnósticos.

A sequência dentro dessa etapa pode ser ajustada conforme dependências técnicas, mas não deve atrasar idioma/extensões nem o backup Suwayomi.

### Etapa 4 — ideias futuras

Tradução opcional, upscale local de páginas, preparação de capítulos, cache de páginas em disco, refinamentos de prévia flutuante, novos formatos de atividade, notificações Windows e outros provedores de tracking ficam depois das funcionalidades essenciais.

## 4. Escopo de conteúdo e interface

A experiência principal deve ser voltada a **manga, manhwa, HQs e comics**. O suporte a **novels** deve continuar onde as fontes e a base oferecerem suporte, especialmente fontes em português.

Rótulos, contadores, filtros, menus e histórico devem usar terminologia coerente com esse escopo. Na Home e nas estatísticas, a unidade de leitura deve ser capítulo.

## 5. Regras técnicas e de segurança

- Os dados originais do Suwayomi e as instalações normais permanecem intocados.
- Usar apenas perfis e fixtures sintéticas para testes de importação e migrations.
- Não copiar milhares de commits nem diretórios inteiros sem revisão.
- Não associar obras por título ou ID ambíguo.
- Não apagar uma obra se sua extensão estiver ausente.
- Não inventar linguagem quando o backup não a informa.
- Não considerar CI, compilação ou geração do Setup como aceite manual.
- Cada frente segue requisito → contrato → implementação → testes → CI → Setup → validação Windows.
- Distribuição de teste: somente **Setup Windows x64 `.exe`**.

## 6. Próximo trabalho

Concluir a auditoria detalhada do histórico, código e documentação dos dois forks antigos; provar item a item o que foi perdido no rollback e o que nunca foi implementado; confirmar a base de código de partida; então preparar a criação dos novos repositórios somente após autorização.

**Não é necessário que o usuário reconstrua a lista de memória.** A lista deve continuar sendo extraída das fontes técnicas e dos registros históricos, com perguntas apenas quando houver uma decisão de produto que não possa ser determinada por evidência.
