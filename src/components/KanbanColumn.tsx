import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus, Inbox } from "lucide-react";
import { useTaskStore, type ColumnType, type Task } from "@/store/useTaskStore";
import TaskCard from "./TaskCard";
import { Button } from "@/components/ui/button";

interface KanbanColumnProps {
  column: ColumnType;
  title: string;
  onAddTask: (column: ColumnType) => void;
  onEditTask: (task: Task) => void;
}

const ITEMS_PER_PAGE = 16;

const KanbanColumn = ({ column, title, onAddTask, onEditTask }: KanbanColumnProps) => {
  const getFilteredTasks = useTaskStore((s) => s.getFilteredTasks);
  useTaskStore((s) => s.searchQuery);
  useTaskStore((s) => s.tasks);

  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  const allTasks = getFilteredTasks(column);
  const tasks = allTasks.slice(0, visibleCount);
  const hasMore = visibleCount < allTasks.length;

  const { setNodeRef, isOver } = useDroppable({ id: column });

  const columnColors: Record<ColumnType, string> = {
    backlog: "bg-column-backlog border-t-column-backlog-accent",
    in_progress: "bg-column-in-progress border-t-column-in-progress-accent",
    review: "bg-column-review border-t-column-review-accent",
    done: "bg-column-done border-t-column-done-accent",
  };

  const dotColors: Record<ColumnType, string> = {
    backlog: "bg-column-backlog-accent",
    in_progress: "bg-column-in-progress-accent",
    review: "bg-column-review-accent",
    done: "bg-column-done-accent",
  };

  return (
    <div
      className={`flex flex-col rounded-xl border-t-4 ${columnColors[column]} min-h-[300px] transition-all duration-200 ${
        isOver ? "ring-2 ring-primary/40 scale-[1.01]" : ""
      }`}
    >
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${dotColors[column]}`} />
          <h3 className="font-semibold text-sm text-foreground">{title}</h3>
          <span className="text-xs text-muted-foreground bg-background/60 px-2 py-0.5 rounded-full font-medium">
            {allTasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddTask(column)}
          className="p-1 rounded-md hover:bg-background/60 text-muted-foreground hover:text-foreground transition-colors"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div
        ref={setNodeRef}
        className="flex-1 px-3 pb-3 space-y-2 kanban-scrollbar overflow-y-auto max-h-[calc(100vh-280px)]"
      >
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onEdit={onEditTask} />
          ))}
        </SortableContext>

        {allTasks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
            <Inbox className="h-8 w-8 mb-2 opacity-40" />
            <p className="text-xs">No tasks</p>
          </div>
        )}

        {hasMore && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full text-xs text-muted-foreground"
            onClick={() => setVisibleCount((c) => c + ITEMS_PER_PAGE)}
          >
            Show more ({allTasks.length - visibleCount} remaining)
          </Button>
        )}
      </div>
    </div>
  );
};

export default KanbanColumn;