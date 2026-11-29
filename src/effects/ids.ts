let counter = 0

export function newTaskId(): string {
  try {
    return crypto.randomUUID()
  } catch {
    counter += 1
    return `task-${Date.now()}-${counter}`
  }
}
