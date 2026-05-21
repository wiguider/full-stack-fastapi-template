### US-001: Passare tra vista tabella e vista card

**Source:** docs/plans/2026-05-21-items-card-view/design.md
**Feature:** Vista a Card per gli Item

**As a** utente autenticato
**I want to** scegliere tramite un toggle se vedere i miei item in tabella o in card
**So that** posso usare la modalità più adatta a come sto lavorando

**Acceptance Criteria:**

- **Given** sono nella pagina Items con almeno un item
  **When** la pagina viene caricata
  **Then** vedo un toggle vista nell'header (accanto a "Add Item") e la vista
  tabella è selezionata di default

- **Given** la vista tabella è attiva
  **When** clicco l'opzione "card" del toggle
  **Then** la vista passa a card senza ricaricare la pagina e l'opzione card
  risulta evidenziata come attiva

- **Given** la vista card è attiva
  **When** clicco l'opzione "tabella" del toggle
  **Then** la vista torna a tabella senza ricaricare la pagina

- **Given** ho selezionato la vista card
  **When** ricarico la pagina o la rivisito
  **Then** la vista riparte da tabella (la preferenza non è persistita)

**Notes:**
- Toggle realizzato con `ButtonGroup` (due icon-button: lista / griglia).
- Stato locale di componente, nessuna persistenza (no URL param, no localStorage).

**Dependencies:** US-002

**Priority:** Must
**Size:** S
