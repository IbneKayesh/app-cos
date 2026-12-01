import { useCallback, useState } from "react";
import cx from "../lib/cx";

/** Rebuilds the card list from the column order after a drop. */
const reorder = (columns, cards, draggedId, toColumnId, toIndex) => {
  const dragged = cards.find((card) => card.id === draggedId);
  if (!dragged) return cards;

  const rendered = cards.filter((card) => card.columnId === toColumnId);
  let insertAt = toIndex ?? rendered.length;

  if (dragged.columnId === toColumnId) {
    const from = rendered.findIndex((card) => card.id === draggedId);
    if (from === insertAt || from === insertAt - 1) return cards;
    if (from < insertAt) insertAt -= 1;
  }

  const known = new Set(columns.map((column) => column.id));
  const rebuilt = columns.flatMap((column) => {
    const items = cards.filter(
      (card) => card.columnId === column.id && card.id !== draggedId,
    );
    if (column.id !== toColumnId) return items;
    const inserted = [...items];
    inserted.splice(
      Math.min(Math.max(insertAt, 0), inserted.length),
      0,
      { ...dragged, columnId: column.id },
    );
    return inserted;
  });

  // Cards whose column was removed from the board are kept at the end.
  const orphans = cards.filter((card) => !known.has(card.columnId));
  return [...rebuilt, ...orphans];
};

/**
 * KanbanBoard — drag-and-drop columns of cards.
 *
 *   <KanbanBoard
 *     columns={[{ id: "todo", title: "To do", color: "warning" }]}
 *     cards={[{ id: "c1", columnId: "todo", title: "Approve PR #12" }]}
 *     onMove={(cardId, toColumnId, toIndex) => ...}
 *   />
 *
 * Drop targets are columns and cards; dragging a card over a card inserts it
 * before that card. `onMove` receives the reordered board as a second argument
 * so callers can persist `{ columns, cards }` in one go.
 * Props: columns, cards, onMove, onCardClick, renderCard, columnKey, hidden,
 * className.
 */
const KanbanBoard = ({
  columns = [],
  cards = [],
  onMove = null,
  onCardClick = null,
  renderCard = null,
  hidden = false,
  className = null,
}) => {
  const [dragId, setDragId] = useState(null);
  const [hover, setHover] = useState(null);

  const handleDrop = useCallback(
    (columnId, index) => {
      if (!dragId) return;
      const nextCards = reorder(columns, cards, dragId, columnId, index);

      if (nextCards !== cards) {
        onMove?.(dragId, columnId, index, { columns, cards: nextCards });
      }

      setDragId(null);
      setHover(null);
    },
    [cards, columns, dragId, onMove],
  );

  return (
    <div className={cx("kanban", className, hidden && "d-none")}>
      {columns.map((column) => {
        const columnCards = cards.filter((card) => card.columnId === column.id);
        const isOverColumn = hover?.columnId === column.id;
        const overLimit = column.limit ? columnCards.length > column.limit : false;

        return (
          <section
            key={column.id}
            className={cx(
              "kanban-column",
              column.color && `kanban-column-${column.color}`,
              isOverColumn && "is-over",
              overLimit && "is-over-limit",
            )}
            onDragOver={(event) => {
              event.preventDefault();
              setHover({ columnId: column.id, index: null });
            }}
            onDrop={(event) => {
              event.preventDefault();
              handleDrop(column.id, null);
            }}
          >
            <header className="kanban-column-header">
              <span className="kanban-column-dot" aria-hidden="true" />
              <h3 className="kanban-column-title">{column.title}</h3>
              <span className="kanban-count">
                {columnCards.length}
                {column.limit ? `/${column.limit}` : ""}
              </span>
            </header>

            <div className="kanban-cards">
              {columnCards.map((card, index) => (
                <article
                  key={card.id}
                  className={cx(
                    "kanban-card",
                    dragId === card.id && "is-dragging",
                    hover?.columnId === column.id && hover?.index === index && "is-drop-before",
                  )}
                  draggable
                  onDragStart={() => setDragId(card.id)}
                  onDragEnd={() => {
                    setDragId(null);
                    setHover(null);
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    setHover({ columnId: column.id, index });
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    handleDrop(column.id, index);
                  }}
                  onClick={onCardClick ? () => onCardClick(card) : undefined}
                >
                  {renderCard ? renderCard(card) : (
                    <>
                      {card.tag && <span className="kanban-card-tag">{card.tag}</span>}
                      <p className="kanban-card-title">{card.title}</p>
                      {card.description && (
                        <p className="kanban-card-description">{card.description}</p>
                      )}
                    </>
                  )}
                </article>
              ))}

              {columnCards.length === 0 && (
                <p className="kanban-empty">Drop cards here</p>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
};

export default KanbanBoard;
