# Moku + Tsunagu — handoff atual

**Atualizado:** 31/12/2026  
**Foco:** substituição staged pelo Moku upstream 0.17, começando pelo leitor. A documentação compartilhada está centralizada em mYagoSec/Moku.

## Estado verificado
| Item | Estado |
|---|---|
| Branch Moku | integration/upstream-017-reader-port-20261230 |
| Commit de limpeza documental Moku | c65841e1cd29f36c2f1476fbcd84a472d0be2f34 |
| SHA do código Moku no Setup 0.17.2 | ec582d6fda1347aca4c7f9a31cb616e6e88227d7 |
| Branch Tsunagu | integration/upstream-017-reader-port-20261230 |
| Commit de limpeza documental Tsunagu | 8122dcb3981fb39921c6fdca00e929cc17c45450 |
| SHA do código Tsunagu no Setup 0.17.2 | 296015172b9d55404c51c20244ed03c43e743aa2 |
| Setup | Moku-Test_0.17.2_x64-setup.exe |
| Workflow Setup | 52924743080 — success |
| SHA-256 | b0e4f4dc3847c39abdb3bab6753992f5d7a9ea5edb76b788fd6ac816a7f995c3 |
| Aceite funcional | Build/artefato verificados; não presumir aceite manual |
| Próximo PATCH | 0.17.3; 0.17.2 já foi consumido |

Os commits de limpeza acima foram aplicados nas branches de integração. Os SHAs funcionais empacotados no Setup são distintos dos commits documentais. Revalidar os heads antes de agir.

## Decisão principal
A primeira substituição funcional será o **leitor completo do Moku oficial 0.17**. Não continuar corrigindo o leitor antigo do fork como estratégia principal. Trazer implementação e comportamento oficiais, preservando contratos do fork por um adapter mínimo e isolado, se necessário.

**Único defeito relatado no leitor oficial 0.17:** selecionar uma página no seletor (por exemplo, 18 ou 40) pode abrir uma página vizinha/anterior/posterior. Não atribuir ao oficial os relatos antigos do leitor do fork sem reprodução.

## Ordem
1. Leitor oficial 0.17.
2. Biblioteca, preservando fluxos próprios aprovados.
3. Página/ficha da obra.
4. Extensions e Sources.
5. Idiomas, variantes, identidade e proveniência ponta a ponta.
6. Recuperação de recursos comprovadamente perdidos.
7. Backlog futuro, conforme prioridade.

Detalhes: [docs/UPSTREAM_017_STAGED_PORT_PLAN.md](docs/UPSTREAM_017_STAGED_PORT_PLAN.md).

## Preservações obrigatórias
- Global Search do fork.
- Edição/alteração de capas do fork.
- Migração de obras e seu botão/fluxo.
- In Library: abrir janela de gerenciamento com obra e pastas selecionadas; permitir remover de uma pasta ou adicionar em outra, sem ação imediata ao clicar.
- Gerenciamento/seletor de pastas da Biblioteca.
- Popular Right Now atual.
- Prévia flutuante sem mudanças por enquanto.
- Menu de contexto do botão direito: inventariar ações e consultar o usuário antes de alterar.

## Método
Portar/substituir uma área → executar testes/CI → gerar Setup Windows x64 → usuário testa → corrigir problemas relatados/reproduzidos → validar → avançar. CI não equivale a aceite funcional. Não criar lista de bugs hipotéticos.

## Limites
Trabalhar somente nas branches indicadas; não tocar em main/upstream, dados locais, bancos reais, backups ou extensões de terceiros; não mesclar PRs sem autorização; não declarar validação sem evidência. Comunicação em português do Brasil.
