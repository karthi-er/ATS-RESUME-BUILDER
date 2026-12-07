import React from 'react';
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Plus, Sparkles, Trash2 } from 'lucide-react';
import { BulletItem } from '../types/resume';

interface SortableBulletRowProps {
  bullet: BulletItem;
  index: number;
  onChangeText: (id: string, text: string) => void;
  onDelete: (id: string) => void;
  onEnhance: (bullet: BulletItem) => void;
}

const SortableBulletRow: React.FC<SortableBulletRowProps> = ({
  bullet,
  index,
  onChangeText,
  onDelete,
  onEnhance,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: bullet.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex items-start gap-1.5 group">
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Reorder bullet ${index + 1}`}
        className="mt-2 p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-grab active:cursor-grabbing shrink-0"
      >
        <GripVertical className="w-3.5 h-3.5" />
      </button>

      <div className="flex-1 space-y-1">
        <textarea
          rows={2}
          aria-label={`Bullet point ${index + 1}`}
          value={bullet.text}
          onChange={(e) => onChangeText(bullet.id, e.target.value)}
          placeholder="Led migration of X to Y, reducing latency by 35% across 120K users..."
          className="w-full px-2.5 py-1.5 text-xs leading-relaxed rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
        />
      </div>

      <div className="flex flex-col gap-1 mt-1 shrink-0">
        <button
          type="button"
          onClick={() => onEnhance(bullet)}
          title="AI Enhance bullet point"
          aria-label={`AI Enhance bullet ${index + 1}`}
          className="p-1.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(bullet.id)}
          title="Delete bullet"
          aria-label={`Delete bullet ${index + 1}`}
          className="p-1.5 text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

interface SortableBulletListProps {
  bullets: BulletItem[];
  onChange: (next: BulletItem[]) => void;
  onEnhanceBullet: (bullet: BulletItem) => void;
}

export const SortableBulletList: React.FC<SortableBulletListProps> = ({
  bullets,
  onChange,
  onEnhanceBullet,
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = bullets.findIndex((b) => b.id === active.id);
    const newIndex = bullets.findIndex((b) => b.id === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      onChange(arrayMove(bullets, oldIndex, newIndex));
    }
  };

  const addBullet = () => {
    const id = `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    onChange([...bullets, { id, text: '' }]);
  };

  return (
    <div className="space-y-2">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={bullets.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {bullets.map((bullet, idx) => (
              <SortableBulletRow
                key={bullet.id}
                bullet={bullet}
                index={idx}
                onChangeText={(id, text) =>
                  onChange(bullets.map((b) => (b.id === id ? { ...b, text } : b)))
                }
                onDelete={(id) => onChange(bullets.filter((b) => b.id !== id))}
                onEnhance={onEnhanceBullet}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <button
        type="button"
        onClick={addBullet}
        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Add Bullet Point</span>
      </button>
    </div>
  );
};
