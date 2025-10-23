"use client"

import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import BoardTaskCard from "./board-task-card"

interface Task {
  id: string
  title: string
  description: string | null
  status: "todo" | "in_progress" | "completed"
  due_date: string | null
  created_at: string
  updated_at: string
}

interface BoardColumnProps {
  status: "todo" | "in_progress" | "completed"
  label: string
  color: string
  tasks: Task[]
  userId: string
  onTaskUpdated: () => void
}

export default function BoardColumn({ status, label, color, tasks, userId, onTaskUpdated }: BoardColumnProps) {
  const { setNodeRef } = useDroppable({
    id: status,
  })

  return (
    <div ref={setNodeRef} className={`rounded-lg p-4 ${color} min-h-96`}>
      <div className="mb-4">
        <h2 className="font-semibold text-foreground">
          {label}
          <span className="ml-2 inline-flex items-center justify-center rounded-full bg-muted px-2.5 py-0.5 text-sm font-medium text-muted-foreground">
            {tasks.length}
          </span>
        </h2>
      </div>

      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {tasks.length === 0 ? (
            <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-muted py-8 text-center text-sm text-muted-foreground">
              No tasks yet
            </div>
          ) : (
            tasks.map((task) => (
              <BoardTaskCard key={task.id} task={task} userId={userId} onTaskUpdated={onTaskUpdated} />
            ))
          )}
        </div>
      </SortableContext>
    </div>
  )
}
