"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable"
import { useRouter } from "next/navigation"
import BoardColumn from "./board-column"

interface Task {
  id: string
  title: string
  description: string | null
  status: "todo" | "in_progress" | "completed"
  due_date: string | null
  created_at: string
  updated_at: string
}

const STATUSES = [
  { id: "todo", label: "To Do", color: "bg-slate-50" },
  { id: "in_progress", label: "In Progress", color: "bg-blue-50" },
  { id: "completed", label: "Completed", color: "bg-green-50" },
]

export default function KanbanBoard({ userId }: { userId: string }) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [dateFilter, setDateFilter] = useState<string>("")
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      distance: 8,
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  useEffect(() => {
    fetchTasks()
  }, [])

  useEffect(() => {
    filterTasks()
  }, [tasks, searchQuery, dateFilter])

  const fetchTasks = async () => {
    try {
      setIsLoading(true)
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })

      if (error) throw error
      setTasks(data || [])
    } catch (error) {
      console.error("Error fetching tasks:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const filterTasks = () => {
    let filtered = tasks

    // Filter by date
    if (dateFilter) {
      filtered = filtered.filter((task) => {
        if (!task.due_date) return false
        const taskDate = new Date(task.due_date).toISOString().split("T")[0]
        return taskDate === dateFilter
      })
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.description?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    setFilteredTasks(filtered)
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event

    if (!over) return

    const taskId = active.id as string
    const newStatus = over.id as string

    if (newStatus === "todo" || newStatus === "in_progress" || newStatus === "completed") {
      try {
        const { error } = await supabase
          .from("tasks")
          .update({ status: newStatus, updated_at: new Date().toISOString() })
          .eq("id", taskId)
          .eq("user_id", userId)

        if (error) throw error
        fetchTasks()
      } catch (error) {
        console.error("Error updating task status:", error)
      }
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/auth/login")
  }

  const handleTaskAdded = () => {
    setShowForm(false)
    fetchTasks()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-foreground">My Tasks</h1>
            <Button variant="outline" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Add Task Button */}
        <div className="mb-8">
          <Button onClick={() => setShowForm(!showForm)} size="lg">
            {showForm ? "Cancel" : "Add New Task"}
          </Button>
        </div>

        {/* Task Form */}
        {showForm && (
          <div className="mb-8">
            <div className="rounded-lg border border-border bg-card p-6">
              <div className="max-w-2xl">
                <TaskFormInline userId={userId} onTaskAdded={handleTaskAdded} />
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="mb-8 grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="search">Search Tasks</Label>
            <Input
              id="search"
              placeholder="Search by title or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Filter by Date</Label>
            <Input id="date" type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
          </div>
        </div>

        {/* Kanban Board */}
        {isLoading ? (
          <div className="text-center text-muted-foreground">Loading tasks...</div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
            <div className="grid gap-6 md:grid-cols-3">
              {STATUSES.map((status) => (
                <BoardColumn
                  key={status.id}
                  status={status.id as "todo" | "in_progress" | "completed"}
                  label={status.label}
                  color={status.color}
                  tasks={filteredTasks.filter((task) => task.status === status.id)}
                  userId={userId}
                  onTaskUpdated={fetchTasks}
                />
              ))}
            </div>
          </DndContext>
        )}
      </main>
    </div>
  )
}

function TaskFormInline({ userId, onTaskAdded }: { userId: string; onTaskAdded: () => void }) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [dueDate, setDueDate] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    try {
      setIsSubmitting(true)
      const { error } = await supabase.from("tasks").insert([
        {
          user_id: userId,
          title: title.trim(),
          description: description.trim() || null,
          status: "todo",
          due_date: dueDate || null,
        },
      ])

      if (error) throw error
      setTitle("")
      setDescription("")
      setDueDate("")
      onTaskAdded()
    } catch (error) {
      console.error("Error creating task:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Task Title</Label>
        <Input
          id="title"
          placeholder="Enter task title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div>
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          placeholder="Enter task description..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          rows={3}
        />
      </div>

      <div>
        <Label htmlFor="due-date">Due Date</Label>
        <Input id="due-date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Creating..." : "Create Task"}
      </Button>
    </form>
  )
}
