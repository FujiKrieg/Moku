# Catálogo priorizado — reconstrução limpa Moku + Tsunagu

**Revisado:** 01/01/2027  
**Objetivo:** mostrar a ordem aprovada, apontar para o inventário item a item e separar funcionalidades antigas, perdas ainda não confirmadas e ideias futuras.

## 1. Ordem obrigatória

| Ordem | Frente | Resultado esperado |
|---|---|---|
| 0 | Fechar auditoria e reconhecer a base oficial | Inventário reconciliado; saber o que Moku 0.17.0/Tsunagu 0.10.0 já oferecem sem adaptações. |
| 1 | Idiomas e Extensions | PT-BR, EN, ALL, identidade correta de Source/variante e pequenos aprimoramentos restantes. |
| 2 | Backup e Suwayomi | Importar integralmente a biblioteca do .tachibk, inclusive obras sem extensão/repositório disponível. |
| 3 | Funcionalidades próprias | Reconstruir seletivamente os recursos do fork antigo que não forem cobertos pelo upstream. |
| 4 | Futuro | Ideias opcionais somente depois das funcionalidades essenciais. |

O ciclo de implementação e aceite está em [PROJECT_EXECUTION_PLAN.md](PROJECT_EXECUTION_PLAN.md).

## 2. Inventário detalhado

[CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md](CLEAN_REBUILD_DETAILED_FEATURE_INVENTORY.md) é a descrição funcional item a item. Abrange idiomas e extensões; backup; busca; Popular; Tags; Home; Biblioteca; ficha e capítulos; leitor; novels; arquivos locais; migração; downloads; automação; integrações; Sync; desempenho e ideias futuras.

O inventário não deve ser considerado fechado até que todos os itens sejam cruzados com as três auditorias técnicas, feedbacks e histórico de commits.

## 3. Classificação de evidência

Cada item deve distinguir:
- Implementado e comprovado no fork antigo.
- Implementado parcialmente ou sem integração comprovada.
- Solicitado/planejado, mas não implementado.
- Já existente no upstream oficial.
- Ausente no upstream e candidato a reconstrução.
- Perda confirmada após comparação.
- Futuro opcional.
- Decisão pendente ou não comprovado.

Existência de arquivo não significa funcionalidade integrada. A comparação deve seguir tela → estado → API → banco → persistência/restore → comportamento instalado.

## 4. Descobertas já registradas

1. O histórico diário/mensal antigo contém formatação HH:mm por capítulo e pode exibir página final.
2. Home Highlights tem helper e configuração, mas a integração com o Hero visível precisa ser confirmada.
3. Popular tem shuffle persistente para resultados que chegam; a ação de reverter foi comprovada na navegação por Source, não necessariamente no Popular.
4. O importador antigo preserva obras com Source indisponível; o formato .tachibk não fornece packageName/chave de repositório por obra, e há campos de página/histórico que precisam de implementação completa.
5. As auditorias antigas registram limitações e recursos adicionais que ainda precisam ser reconciliados item a item com o inventário.

## 5. Recursos antigos e possíveis perdas

A relação dos recursos encontrados no fork antigo e a matriz comparativa de recuperação estão em [LOST_FEATURES_RECOVERY.md](LOST_FEATURES_RECOVERY.md).

**Não há perdas confirmadas ainda.** O inventário antigo existe, mas a matriz só pode identificar perdas depois de comparar cada recurso com a base oficial fixa e comprovar sua ausência ou diferença. Recursos apenas parcialmente integrados devem manter esse estado.

## 6. Backlog futuro

O backlog de ideias registradas e candidatos técnicos ainda não aprovados está em [FUTURE_FEATURES_BACKLOG.md](FUTURE_FEATURES_BACKLOG.md). A presença no backlog não autoriza implementação automática nem altera a prioridade das Fases 1 e 2.

## 7. Regra para o reconhecimento do upstream

A checagem da base limpa serve para identificar o que pode ser mantido nativamente e o que precisa ser reconstruído. Não deve transformar problemas específicos dos forks antigos em defeitos atribuídos à base oficial. Nenhum recurso será descartado apenas porque a implementação antiga está parcialmente integrada.
