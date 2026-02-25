import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ColumnType = "backlog" | "in_progress" | "review" | "done";

export interface Task {
  id: number;
  title: string;
  description: string;
  column: ColumnType;
  order: number;
  createdAt: string;
}

interface TaskStore {
  tasks: Task[];
  searchQuery: string;
  nextId: number;
  setSearchQuery: (query: string) => void;
  addTask: (task: Omit<Task, "id" | "createdAt" | "order">) => void;
  updateTask: (id: number, updates: Partial<Omit<Task, "id">>) => void;
  deleteTask: (id: number) => void;
  moveTask: (id: number, column: ColumnType, newIndex?: number) => void;
  getFilteredTasks: (column: ColumnType) => Task[];
}

const initialTasks: Task[] = [
  { id: 1, title: "Design homepage", description: "Include hero section and navigation bar", column: "backlog", order: 0, createdAt: new Date().toISOString() },
  { id: 2, title: "Setup authentication", description: "Implement login and signup flow", column: "backlog", order: 1, createdAt: new Date().toISOString() },
  { id: 3, title: "Build API endpoints", description: "Create REST API for task management", column: "in_progress", order: 0, createdAt: new Date().toISOString() },
  { id: 4, title: "Write unit tests", description: "Add tests for core components", column: "review", order: 0, createdAt: new Date().toISOString() },
  { id: 5, title: "Setup CI/CD", description: "Configure GitHub Actions pipeline", column: "done", order: 0, createdAt: new Date().toISOString() },
  { id: 6, title: "Database schema", description: "Design and implement database tables", column: "in_progress", order: 1, createdAt: new Date().toISOString() },
  { id: 7, title: "Mobile responsive", description: "Make all pages mobile friendly", column: "backlog", order: 2, createdAt: new Date().toISOString() },
  { id: 8, title: "Performance audit", description: "Run Lighthouse and optimize scores", column: "review", order: 1, createdAt: new Date().toISOString() },
];

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: initialTasks,
      searchQuery: "",
      nextId: 9,
      setSearchQuery: (query) => set({ searchQuery: query }),
      addTask: (task) =>
        set((state) => {
          const colTasks = state.tasks.filter((t) => t.column === task.column);
          const maxOrder = colTasks.length > 0 ? Math.max(...colTasks.map((t) => t.order)) + 1 : 0;
          return {
            tasks: [
              ...state.tasks,
              { ...task, id: state.nextId, order: maxOrder, createdAt: new Date().toISOString() },
            ],
            nextId: state.nextId + 1,
          };
        }),
      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),
      deleteTask: (id) =>
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),
      moveTask: (id, column, newIndex) =>
        set((state) => {
          const task = state.tasks.find((t) => t.id === id);
          if (!task) return state;

          const targetTasks = state.tasks
            .filter((t) => t.column === column && t.id !== id)
            .sort((a, b) => a.order - b.order);

          const insertAt = newIndex !== undefined ? newIndex : targetTasks.length;

          targetTasks.splice(insertAt, 0, { ...task, column });

          const reordered = targetTasks.map((t, i) => ({ ...t, order: i }));

          const otherTasks = state.tasks.filter(
            (t) => t.id !== id && t.column !== column
          );

          return { tasks: [...otherTasks, ...reordered] };
        }),
      getFilteredTasks: (column) => {
        const { tasks, searchQuery } = get();
        const q = searchQuery.toLowerCase();
        return tasks
          .filter(
            (t) =>
              t.column === column &&
              (q === "" ||
                t.title.toLowerCase().includes(q) ||
                t.description.toLowerCase().includes(q))
          )
          .sort((a, b) => a.order - b.order);
      },
    }),
    { name: "kanban-tasks" }
  )
);
