"use client"

import { useState } from "react"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import SubtaskList from "./subtask-list"
import SubtaskForm from "./subtask-form"
import { GripVertical, Trash2, ChevronDown, ChevronUp } from "lucide-react"

interface Task {
  id: string
  title: string
  description: string | null
  status: "todo" | "in_progress" | "completed"
  due_date: string | null
  created_at: string
  updated_at: string
}

interface BoardTaskCardProps {
  task: Task
  userId: string
  onTaskUpdated: () => void
}

export default function BoardTaskCard({ task, userId, onTaskUpdated }: BoardTaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })
  const [showSubtasks, setShowSubtasks] = useState(false)
  const [showSubtaskForm, setShowSubtaskForm] = useState(false)
  const supabase = createClient()

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this task?")) return

    try {
      const { error } = await supabase.from("tasks").delete().eq("id", task.id).eq("user_id", userId)

      if (error) throw error
      onTaskUpdated()
    } catch (error) {
      console.error("Error deleting task:", error)
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return null
    const date = new Date(dateString)
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    if (date.toDateString() === today.toDateString()) return "Today"
    if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow"

    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  return (
    <div ref={setNodeRef} style={style}>
      <Card className="cursor-grab active:cursor-grabbing">
        <CardHeader className="pb-3">
          <div className="flex items-start gap-2">
            <div {...attributes} {...listeners} className="mt-1 cursor-grab active:cursor-grabbing">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-base break-words">{task.title}</CardTitle>
              {task.description && (
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{task.description}</p>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              className="h-6 w-6 p-0 text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {/* Due Date */}
          {task.due_date && (
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-flex items-center rounded-full bg-muted px-2 py-1 text-muted-foreground">
                {formatDate(task.due_date)}
              </span>
            </div>
          )}

          {/* Subtasks Section */}
          <div className="border-t pt-3">
            <button
              onClick={() => setShowSubtasks(!showSubtasks)}
              className="flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              {showSubtasks ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
              Subtasks
            </button>

            {showSubtasks && (
              <div className="mt-3 space-y-2">
                <SubtaskList taskId={task.id} userId={userId} onSubtaskUpdated={onTaskUpdated} />

                {!showSubtaskForm && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSubtaskForm(true)}
                    className="w-full text-xs"
                  >
                    Add Subtask
                  </Button>
                )}

                {showSubtaskForm && (
                  <div className="mt-2">
                    <SubtaskForm
                      taskId={task.id}
                      userId={userId}
                      onSubtaskAdded={() => {
                        setShowSubtaskForm(false)
                        onTaskUpdated()
                      }}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
