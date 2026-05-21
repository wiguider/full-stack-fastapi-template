### US-002: Visualizzare gli item come card

**Source:** docs/plans/2026-05-21-items-card-view/design.md
**Feature:** Vista a Card per gli Item

**As a** utente autenticato
**I want to** vedere ogni item come una card con titolo, descrizione, ID e azioni
**So that** posso scansionare visivamente i miei item e agire su di essi

**Acceptance Criteria:**

- **Given** la vista card è attiva e ho degli item
  **When** la griglia viene mostrata
  **Then** ogni item appare come una card con titolo, descrizione, ID con
  pulsante di copia e il menu azioni (Edit/Delete)

- **Given** un item senza descrizione
  **When** vedo la sua card
  **Then** la descrizione mostra "No description" in corsivo

- **Given** sono su una card
  **When** clicco il pulsante di copia accanto all'ID
  **Then** l'ID viene copiato negli appunti con feedback visivo (come in tabella)

- **Given** sono su una card
  **When** apro il menu azioni e scelgo Edit o Delete
  **Then** il comportamento è identico a quello della vista tabella

- **Given** la finestra cambia larghezza
  **When** osservo la griglia card
  **Then** il layout è responsive (1 colonna mobile, 2 su schermo medio,
  3 su schermo largo)

- **Given** non ho nessun item
  **When** apro la pagina Items
  **Then** vedo l'empty state esistente ("You don't have any items yet"),
  indipendentemente dal toggle

**Notes:**
- Riuso di `ItemActionsMenu` e del pattern di copia ID già esistenti.
- Nessun nuovo campo (niente immagini/thumbnail).

**Dependencies:** —

**Priority:** Must
**Size:** M
