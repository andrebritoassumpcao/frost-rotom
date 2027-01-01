---
paths:
  - "src/db/**"
  - "drizzle/**"
---
- Chaves estrangeiras, unicidade e NOT NULL no banco, não só no código.
- Índice para cada filtro ou ordenação frequente.
- Listas sempre paginadas. Nada de consulta dentro de laço (N+1).
- Mudança destrutiva em duas etapas: expandir, migrar dados, depois remover.
