// hooks/useTodos.ts
import { useEffect, useState } from 'react';
import { todoAPI } from '../data/api';
import { Todo } from '../domain/Todo';
import { TodoModel } from '../domain/TodoModel';

export function useTodos() {
  const [todos, setTodos] = useState<TodoModel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    todoAPI.getTodos().then(response => {
      if (response.success && Array.isArray(response.data)) {
        setTodos(
          response.data
            .filter((todo): todo is Todo => !!todo && typeof todo === 'object')
            .map(todo => new TodoModel(todo))
        );
      }
      setLoading(false);
    });
  }, []);

  // Add todo logic
  async function addTodo(data: {
    title: string;
    description?: string;
    priority: 'low' | 'medium' | 'high';
    dueDate?: string;
  }) {
    const response = await todoAPI.createTodo(data);
    if (response.success && response.data && typeof response.data === 'object') {
      setTodos(prev => [new TodoModel(response.data as Todo), ...prev]);
      return true;
    }
    return false;
  }

  // Toggle todo completion
  async function toggleTodo(todoId: string) {
    const todo = todos.find(t => t.raw.id === todoId);
    if (!todo) return false;

    const response = await todoAPI.updateTodo(todoId, {
      completed: !todo.raw.completed,
    });
    
    if (response.success && response.data && typeof response.data === 'object') {
      setTodos(prev =>
        prev.map(t => 
          t.raw.id === todoId ? new TodoModel(response.data as Todo) : t
        )
      );
      return true;
    }
    return false;
  }

  // Delete todo
  async function deleteTodo(todoId: string) {
    const response = await todoAPI.deleteTodo(todoId);
    if (response.success) {
      setTodos(prev => prev.filter(t => t.raw.id !== todoId));
      return true;
    }
    return false;
  }

  return { todos, loading, addTodo, toggleTodo, deleteTodo };
}