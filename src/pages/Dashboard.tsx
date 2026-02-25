import { useState, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import { Plus } from "lucide-react";
import { useTaskStore, type ColumnType, type Task } from "@/store/useTaskStore";
import KanbanColumn from "@/components/KanbanColumn";
import TaskModal from "@/components/TaskModal";
import SearchBar from "@/components/SearchBar";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";

const COLUMNS: { id: ColumnType; title: string }[] = [
  { id: "backlog", title: "Backlog" },
  { id: "in_progress", title: "In Progress" },
  { id: "review", title: "Review" },
  { id: "done", title: "Done" },
];

const COLUMN_IDS = COLUMNS.map((c) => c.id);

const Dashboard = () => {
  const moveTask = useTaskStore((s) => s.moveTask);
  const tasks = useTaskStore((s) => s.tasks);
  const getFilteredTasks = useTaskStore((s) => s.getFilteredTasks);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultColumn, setDefaultColumn] = useState<ColumnType>("backlog");
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const task = tasks.find((t) => t.id === event.active.id);
      if (task) setActiveTask(task);
    },
    [tasks],
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveTask(null);
      const { active, over } = event;
      if (!over) return;

      const taskId = active.id as number;
      const overId = over.id as string;

      // Dropped on a column directly
      if (COLUMN_IDS.includes(overId as ColumnType)) {
        moveTask(taskId, overId as ColumnType);
        return;
      }

      // Dropped on another task — find that task's column and index
      const overTask = tasks.find((t) => t.id === Number(overId));
      if (overTask) {
        const columnTasks = getFilteredTasks(overTask.column);
        const overIndex = columnTasks.findIndex((t) => t.id === overTask.id);
        moveTask(taskId, overTask.column, overIndex);
      }
    },
    [moveTask, tasks, getFilteredTasks],
  );

  const handleAddTask = (column: ColumnType) => {
    setEditingTask(null);
    setDefaultColumn(column);
    setModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header handleAddTask={handleAddTask} />

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {COLUMNS.map((col) => (
              <KanbanColumn
                key={col.id}
                column={col.id}
                title={col.title}
                onAddTask={handleAddTask}
                onEditTask={handleEditTask}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask && (
              <div className="bg-card rounded-lg border border-border p-3 shadow-xl rotate-1 opacity-90 max-w-[300px]">
                <h4 className="font-semibold text-sm text-card-foreground truncate">
                  {activeTask.title}
                </h4>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {activeTask.description}
                </p>
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </main>

      <TaskModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        task={editingTask}
        defaultColumn={defaultColumn}
      />
    </div>
  );
};

export default Dashboard;
