"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface SubtaskFormProps {
  taskId: string
  userId: string
  onSubtaskAdded: () => void
}

export default function SubtaskForm({ taskId, userId, onSubtaskAdded }: SubtaskFormProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [dueDate, setDueDate] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!title.trim()) {
      setError("Title is required")
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase.from("subtasks").insert({
        task_id: taskId,
        user_id: userId,
        title: title.trim(),
        description: description.trim() || null,
        due_date: dueDate || null,
        status: "todo",
      })

      if (error) throw error

      setTitle("")
      setDescription("")
      setDueDate("")
      onSubtaskAdded()
    } catch (error) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-border bg-muted/50 p-3">
      <div className="space-y-2">
        <Label htmlFor="subtask-title" className="text-sm">
          Subtask Title
        </Label>
        <Input
          id="subtask-title"
          placeholder="Enter subtask title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="text-sm"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="subtask-description" className="text-sm">
          Description
        </Label>
        <Textarea
          id="subtask-description"
          placeholder="Enter subtask description..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="text-sm"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="subtask-due-date" className="text-sm">
          Due Date
        </Label>
        <Input
          id="subtask-due-date"
          type="datetime-local"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="text-sm"
        />
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      <Button type="submit" size="sm" className="w-full" disabled={isLoading}>
        {isLoading ? "Adding..." : "Add Subtask"}
      </Button>
    </form>
  )
}
