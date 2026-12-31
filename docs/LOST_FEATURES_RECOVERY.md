# Recuperação de recursos aprovados possivelmente perdidos

**Status:** inventário investigativo inicial; os itens abaixo não são declarações de ausência confirmada.

## Método
O usuário não precisa lembrar nem listar tudo. Reconstruir por comparação entre builds/commits aprovados, diffs, handoffs, feedbacks, auditorias, código atual e testes.

Baseline histórica importante: Moku Test #28, Moku commit cf6d60f6fa3a2587f6b617ecace6433f65138837 e Tsunagu commit 2b49df858754d14a38e9929ca5cd04e9eaa09d40. Comparar por comportamento; uma diferença de código não prova regressão.

## Estado das evidências
**Nenhum recurso deve ser marcado como “perdido confirmado” apenas com o snapshot documental atual.** Há candidatos e regressões históricas que precisam ser comparados ao código/build vigente.

| Área | Evidência/candidato histórico | Próxima verificação |
|---|---|---|
| Home | Histórico de erro 500/renderização e retry sem sucesso | Comparar Home atual com design, ambience, descrição e fluxo aprovados; só marcar regressão se reproduzido. |
| Biblioteca/capas | Relatos de lentidão em bibliotecas grandes, capas que recarregam ao rolar para cima e ausência de reaproveitamento imediato ao abrir a ficha | Auditar cache/hidratação; pode ser desempenho, não função removida. |
| Extensões/obras salvas | Registro de tela de saúde/estado das extensões e lista que não mostrava algumas obras até abrir a extensão | Reproduzir listagem e estado salvo. |
| Leitor antigo do fork | Long Strip, retomada e navegação em docs/READER_NAVIGATION_REGRESSION e docs/READER_RELIABILITY_CONTINUITY | Histórico do leitor antigo; não atribuir ao oficial 0.17. |
| Busca, migração e pastas | Global Search, Migration, In Library/folder picker e gerenciamento de pastas são considerados superiores no fork | Não substituir; confirmar presença e comportamento. |
| Popular Right Now | Usuário considera a versão atual melhor que a upstream | Preservar; auditar apenas perda/regressão da versão do fork. |
| Identidade/idiomas | Registros de desencontro entre nome, idioma e origem das variantes PT-BR/EN/ALL | Requisito ativo de correção ponta a ponta. |

## Registro progressivo
Para cada item: comportamento esperado, evidência (build/commit/documento/relato), presença atual no código, teste/reprodução, classificação (preservado, perdido confirmado, regressão reproduzida, desconhecido ou substituído intencionalmente), ação e critério de aceite.

Não criar bugs hipotéticos nem exigir uma lista exaustiva do usuário. Perguntar só quando houver conflito real, falta de evidência ou preferência que não possa ser deduzida.
