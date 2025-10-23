"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import SubtaskItem from "./subtask-item"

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

interface SubtaskListProps {
  taskId: string
  userId: string
  onSubtaskUpdated: () => void
}

export default function SubtaskList({ taskId, userId, onSubtaskUpdated }: SubtaskListProps) {
  const [subtasks, setSubtasks] = useState<Subtask[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchSubtasks()
  }, [taskId])

  const fetchSubtasks = async () => {
    try {
      setIsLoading(true)
      const { data, error } = await supabase
        .from("subtasks")
        .select("*")
        .eq("task_id", taskId)
        .eq("user_id", userId)
        .order("created_at", { ascending: false })

      if (error) throw error
      setSubtasks(data || [])
    } catch (error) {
      console.error("Error fetching subtasks:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubtaskUpdated = () => {
    fetchSubtasks()
    onSubtaskUpdated()
  }

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading subtasks...</p>
  }

  if (subtasks.length === 0) {
    return <p className="text-sm text-muted-foreground">No subtasks yet</p>
  }

  return (
    <div className="space-y-2">
      {subtasks.map((subtask) => (
        <SubtaskItem key={subtask.id} subtask={subtask} userId={userId} onSubtaskUpdated={handleSubtaskUpdated} />
      ))}
    </div>
  )
}
