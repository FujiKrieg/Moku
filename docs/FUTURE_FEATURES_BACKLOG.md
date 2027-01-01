# Backlog de funcionalidades futuras — Moku + Tsunagu

**Estado:** backlog para depois das prioridades essenciais. Nada aqui deve ser implementado automaticamente. A classificação deve permanecer separada entre ideia registrada e melhoria ainda não aprovada.

## Ideias futuras já registradas no inventário

| ID | Ideia | Observação |
|---|---|---|
| FUT-01 | Tradução opcional de capítulos | Preservar o original e permitir alternar/comparar. |
| FUT-02 | Upscale local de páginas por obra | Manter original e proveniência do derivado. |
| FUT-03 | Integração local com ferramenta de upscale | Não automatizar a interface gráfica do aplicativo externo. |
| FUT-04 | Preparação/pré-carregamento de capítulos em segundo plano | Fila com prioridade, limite de recursos, cancelamento e estado visível. |
| FUT-05 | Cache de páginas em disco | Avaliar espaço, I/O e utilidade para releitura/offline. |
| FUT-06 | Prévia flutuante | Melhorias opcionais e protótipo antes de decidir. |
| FUT-07 | Recent Activity | Novos formatos de apresentação, mantendo os dados existentes. |
| FUT-08 | Biblioteca | Melhorias adicionais de navegação e scroll. |
| FUT-09 | Notificações nativas do Windows | Definir eventos, controles e frequência. |
| FUT-10 | Tracking | Outros provedores além dos já existentes. |
| FUT-11 | Menus de contexto | Refinamentos depois de inventariar todas as ações. |

## Candidatos técnicos encontrados nas auditorias — ainda não aprovados como escopo

Estes itens aparecem como lacunas ou possíveis melhorias de paridade. Não devem ser tratados como pedidos confirmados sem revisão:

- Suporte a lista externa de repositório de extensões (extensionListUrl).
- Aviso de extensão que deixou de constar no índice.
- Uso de identificador numérico de versão (versionCode) para comparação mais confiável.
- Validação/verificação de assinatura de artefatos, após estudar o modelo dos repositórios.
- Renovação de URL de capa expirada mantendo a imagem anterior.
- Suporte adicional a tags de idioma genéricas como pt e pt-PT, sem substituir PT-BR.
- Tradução integral da interface para português, caso ainda não exista na base oficial.
- Consulta leve de Sources para evitar efeitos colaterais de sincronização em telas de prévia.
- Avaliar outros provedores de tracking apenas se houver necessidade real.

## Regra de priorização

1. Não iniciar FUT enquanto Fases 1 e 2 estiverem pendentes.
2. Não iniciar FUT enquanto houver defeitos bloqueadores nas funcionalidades essenciais.
3. Cada item precisa de aprovação, escopo, dependências, análise de custo/risco e critérios de teste.
4. Um item pode ser descartado, adiado ou redefinido; registrar a decisão e o motivo.
5. Atualizar o plano de execução somente depois da aprovação explícita do item.
