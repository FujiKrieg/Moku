# Moku + Tsunagu — handoff atual

**Atualizado:** 31/12/2026  
**Estratégia:** nova linhagem baseada nos snapshots oficiais Moku v0.17.0 e Tsunagu v0.10.0.  
**Estado:** planejamento revisado; novos repositórios ainda não criados; nenhum código funcional desta nova linhagem foi alterado.

## Bases fixas

| Projeto | Tag oficial | SHA |
|---|---|---|
| Moku | v0.17.0 | `6f758488e7a35f3d4c73833fbff3936e0e3f180b` |
| Tsunagu | v0.10.0 | `d96c6b3d7870b5c2ce3eb73903a866d5794f537c` |

## Ordem confirmada

1. Reconhecimento breve do que já existe no upstream.
2. **Idioma e Extensions:** PT-BR, EN, ALL, identidade correta das variantes e pequenos aprimoramentos restantes.
3. **Backup:** importação integral da biblioteca Suwayomi `.tachibk`, inclusive obras cuja extensão/repositório não esteja disponível; preservar metadados, capítulos, leitura, categorias e dados de histórico/página existentes no arquivo.
4. Reconstrução das funcionalidades próprias detalhadas no inventário.
5. Ideias futuras opcionais.

O `.tachibk` não grava packageName nem chave de repositório por obra. O importador deve associar idioma/origem apenas quando a correspondência com Sources conhecidas for única; nos demais casos, preservar a obra e manter a origem não resolvida, sem adivinhar.

## Descobertas concretas da auditoria

- O histórico diário e mensal antigo já formata horário HH:mm por capítulo e pode exibir página final e duração. Preservar e validar.
- A Home visível tem Hero de 4 slots, descrição Markdown, gêneros clicáveis, pins e ambiência derivada da capa.
- O helper/editor de Home Highlights contém mais origens de feed, até 10 itens e até 5 pins, mas a integração com o Hero atual precisa ser confirmada.
- Popular tem fila por Source, intercalação, deduplicação, paginação, shuffle e snapshot/scroll persistente.
- O importador antigo já preserva obras quando a Source não está disponível; o fluxo ainda precisa cobrir integralmente todos os campos de página/histórico disponíveis no padrão.

## Documentos canônicos

- [Plano mestre](docs/CLEAN_REBUILD_MASTER_PLAN.md)
- [Catálogo priorizado](docs/CLEAN_REBUILD_FEATURE_CATALOG.md)
- [Inventário detalhado](docs/CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md)
- [Matriz de aceite](docs/CLEAN_BASE_ACCEPTANCE_MATRIX.md)
- [Índice documental](DOCUMENTATION_INDEX.md)

## Estado dos repositórios

Os forks antigos continuam preservados:
- https://github.com/mYagoSec/Moku
- https://github.com/mYagoSec/Tsunagu

Nenhum novo repositório foi criado nesta etapa. Não modificar main/upstream, instalações existentes, AppData normal, bancos reais ou backups originais.

## Próxima ação

Terminar a reconciliação do inventário detalhado com as três auditorias, histórico de commits e módulos restantes dos dois forks; então preparar a criação dos novos repositórios pelos SHAs fixos. O usuário não precisa listar manualmente funcionalidades já documentadas ou implementadas.
