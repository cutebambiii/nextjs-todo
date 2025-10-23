"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import SubtaskList from "./subtask-list"
import SubtaskForm from "./subtask-form"

interface Task {
  id: string
  title: string
  description: string | null
  status: "todo" | "in_progress" | "completed"
  due_date: string | null
  created_at: string
  updated_at: string
}

interface TaskCardProps {
  task: Task
  userId: string
  onTaskUpdated: () => void
}

export default function TaskCard({ task, userId, onTaskUpdated }: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [showSubtaskForm, setShowSubtaskForm] = useState(false)
  const supabase = createClient()

  const handleStatusChange = async (newStatus: string) => {
    try {
      const { error } = await supabase
        .from("tasks")
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq("id", task.id)
        .eq("user_id", userId)

      if (error) throw error
      onTaskUpdated()
    } catch (error) {
      console.error("Error updating task status:", error)
    }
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
    if (!dateString) return "No due date"
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800"
      case "in_progress":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{task.title}</CardTitle>
            {task.description && <p className="mt-2 text-sm text-muted-foreground">{task.description}</p>}
          </div>
          <Button variant="ghost" size="sm" onClick={handleDelete} className="text-destructive hover:text-destructive">
            Delete
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Status</label>
          <Select value={task.status} onValueChange={handleStatusChange}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todo">To Do</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Due Date */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Due Date</label>
          <p className="text-sm text-muted-foreground">{formatDate(task.due_date)}</p>
        </div>

        {/* Subtasks */}
        <div className="space-y-3 border-t pt-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Subtasks</h4>
            <Button variant="outline" size="sm" onClick={() => setShowSubtaskForm(!showSubtaskForm)}>
              {showSubtaskForm ? "Cancel" : "Add"}
            </Button>
          </div>

          {showSubtaskForm && (
            <SubtaskForm
              taskId={task.id}
              userId={userId}
              onSubtaskAdded={() => {
                setShowSubtaskForm(false)
                onTaskUpdated()
              }}
            />
          )}

          <SubtaskList taskId={task.id} userId={userId} onSubtaskUpdated={onTaskUpdated} />
        </div>
      </CardContent>
    </Card>
  )
}
