### US-003: Paginare la vista card come la tabella

**Source:** docs/plans/2026-05-21-items-card-view/design.md
**Feature:** Vista a Card per gli Item

**As a** utente autenticato
**I want to** che la vista card abbia la stessa paginazione della tabella
**So that** posso navigare molti item in modo coerente tra le due viste

**Acceptance Criteria:**

- **Given** la vista card è attiva e ho più item della dimensione pagina
  **When** osservo la griglia
  **Then** vedo i controlli di paginazione (prima/precedente/successiva/ultima)
  e il selettore righe-per-pagina con le stesse opzioni della tabella
  (5/10/25/50)

- **Given** la vista card è attiva
  **When** cambio pagina o dimensione pagina
  **Then** la griglia mostra il sottoinsieme di item corretto e il testo
  "Showing X to Y of Z" è coerente

- **Given** ho un numero di item inferiore a una pagina
  **When** osservo la vista card
  **Then** i controlli di paginazione non vengono mostrati (come in tabella)

- **Given** uso la vista tabella dopo il refactor di paginazione
  **When** navigo le pagine
  **Then** il comportamento è identico a prima (nessuna regressione)

**Notes:**
- Il footer di paginazione viene estratto da `DataTable` in un componente
  condiviso; la griglia card usa `useReactTable` + `getPaginationRowModel`.

**Dependencies:** US-002

**Priority:** Must
**Size:** S
