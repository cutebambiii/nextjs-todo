"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Subtask {
  id: string
  task_id: string
  title: string
  description: string | null
  status: "todo" | "in_progress" | "completed"
  due_date: string | null
  created_at: string
  updated_at: string
}

interface SubtaskItemProps {
  subtask: Subtask
  userId: string
  onSubtaskUpdated: () => void
}

export default function SubtaskItem({ subtask, userId, onSubtaskUpdated }: SubtaskItemProps) {
  const supabase = createClient()

  const handleStatusChange = async (newStatus: string) => {
    try {
      const { error } = await supabase
        .from("subtasks")
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq("id", subtask.id)
        .eq("user_id", userId)

      if (error) throw error
      onSubtaskUpdated()
    } catch (error) {
      console.error("Error updating subtask status:", error)
    }
  }

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this subtask?")) return

    try {
      const { error } = await supabase.from("subtasks").delete().eq("id", subtask.id).eq("user_id", userId)

      if (error) throw error
      onSubtaskUpdated()
    } catch (error) {
      console.error("Error deleting subtask:", error)
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "No due date"
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/50 p-3">
      <div className="flex-1">
        <p className="text-sm font-medium">{subtask.title}</p>
        {subtask.description && <p className="text-xs text-muted-foreground">{subtask.description}</p>}
        <p className="text-xs text-muted-foreground">{formatDate(subtask.due_date)}</p>
      </div>

      <Select value={subtask.status} onValueChange={handleStatusChange}>
        <SelectTrigger className="w-32">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="todo">To Do</SelectItem>
          <SelectItem value="in_progress">In Progress</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
        </SelectContent>
      </Select>

      <Button variant="ghost" size="sm" onClick={handleDelete} className="text-destructive hover:text-destructive">
        Delete
      </Button>
    </div>
  )
}
