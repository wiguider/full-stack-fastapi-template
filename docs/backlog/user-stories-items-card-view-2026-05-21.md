# User Stories: Vista a Card per gli Item

**Source:** docs/plans/2026-05-21-items-card-view/design.md
**Date:** 2026-05-21
**Author:** Claude Story Generator
**Status:** Draft — Pending team review

---

## Overview

La pagina Items mostra oggi gli item solo in forma tabellare. Questa feature
aggiunge una vista alternativa "a card" e un toggle nell'header che permette
all'utente di passare tra le due modalità. È un cambiamento additivo,
frontend-only, senza modifiche al backend.

## Personas

| Persona | Description | Key Needs |
|---------|-------------|-----------|
| Utente autenticato | Utente loggato che gestisce i propri item nella pagina Items | Scegliere come visualizzare i propri item; lettura/scansione rapida; mantenere le azioni Edit/Delete |

---

## US-001: Passare tra vista tabella e vista card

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

**Priority:** Must
**Size:** S

---

## US-002: Visualizzare gli item come card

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

**Priority:** Must
**Size:** M

---

## US-003: Paginare la vista card come la tabella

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

**Priority:** Must
**Size:** S

---

## Dependency Map

```mermaid
graph LR
  US-002 --> US-001
  US-002 --> US-003
```

US-002 (la card e la griglia) è la base; US-001 (toggle) e US-003
(paginazione) si innestano sulla griglia card. US-001 e US-003 sono
indipendenti tra loro e parallelizzabili una volta pronta US-002.

## Implementation Order

| Phase | Stories | Rationale |
|-------|---------|-----------|
| 1 - Foundation | US-002 | Card + griglia + refactor `CopyId` |
| 2 - Integrazione | US-001, US-003 | Toggle e paginazione condivisa sulla griglia |

---

## Summary

| Metric | Count |
|--------|-------|
| Total Stories | 3 |
| Must Have | 3 |
| Should Have | 0 |
| Could Have | 0 |
| Estimated Sprints | 1 |

---

## Assumptions & Open Questions

### Assumptions
- La query item resta `skip: 0, limit: 100` — la paginazione è interamente
  client-side, come oggi in tabella.
- Le card non mostrano nuovi dati oltre a quelli già in `ItemPublic`.

### Open Questions
- Nessuna — scope confermato con l'utente nelle fasi 1-2.

### Out of Scope
- Persistenza della preferenza vista.
- Modifiche backend / API / client generato.
- Nuovi campi item (immagini, metadati).

### Technical Spikes
- Nessuno.
