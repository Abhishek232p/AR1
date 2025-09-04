import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Session } from '@supabase/supabase-js';

interface TodoListProps {
  session: Session;
}

interface Todo {
  id: number;
  user_id: string;
  task: string;
  is_complete: boolean;
  inserted_at: string;
}

function TodoList({ session }: TodoListProps) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTask, setNewTask] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTodos();
  }, [session]);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .eq('user_id', session.user.id)
        .order('inserted_at', { ascending: false });

      if (error) throw error;
      if (data) setTodos(data);
    } catch (error: any) {
      console.error('Error fetching todos:', error.message);
      setError('Failed to fetch todos. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    try {
      setError(null);
      const { data, error } = await supabase
        .from('todos')
        .insert([
          {
            user_id: session.user.id,
            task: newTask.trim(),
            is_complete: false,
          },
        ])
        .select();

      if (error) throw error;
      if (data) {
        setTodos([...data, ...todos]);
        setNewTask('');
      }
    } catch (error: any) {
      console.error('Error adding todo:', error.message);
      setError('Failed to add todo. Please try again.');
    }
  };

  const toggleTodoCompletion = async (id: number, is_complete: boolean) => {
    try {
      setError(null);
      const { error } = await supabase
        .from('todos')
        .update({ is_complete: !is_complete })
        .eq('id', id);

      if (error) throw error;

      // Update local state
      setTodos(
        todos.map((todo) => {
          if (todo.id === id) {
            return { ...todo, is_complete: !todo.is_complete };
          }
          return todo;
        })
      );
    } catch (error: any) {
      console.error('Error updating todo:', error.message);
      setError('Failed to update todo. Please try again.');
    }
  };

  const deleteTodo = async (id: number) => {
    try {
      setError(null);
      const { error } = await supabase.from('todos').delete().eq('id', id);

      if (error) throw error;

      // Update local state
      setTodos(todos.filter((todo) => todo.id !== id));
    } catch (error: any) {
      console.error('Error deleting todo:', error.message);
      setError('Failed to delete todo. Please try again.');
    }
  };

  return (
    <div className="content" style={{ marginTop: '2rem' }}>
      <h2>Todo List</h2>

      <form onSubmit={addTodo} style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            placeholder="Add a new task"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            style={{ marginBottom: 0 }}
          />
          <button type="submit">Add</button>
        </div>
      </form>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <p>Loading todos...</p>
      ) : todos.length === 0 ? (
        <p>No todos yet. Add one above!</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {todos.map((todo) => (
            <li
              key={todo.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem',
                marginBottom: '0.5rem',
                backgroundColor: '#f9f9f9',
                borderRadius: '4px',
                borderLeft: `4px solid ${todo.is_complete ? '#3ecf8e' : '#e2e8f0'}`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  checked={todo.is_complete}
                  onChange={() => toggleTodoCompletion(todo.id, todo.is_complete)}
                  style={{ cursor: 'pointer' }}
                />
                <span
                  style={{
                    textDecoration: todo.is_complete ? 'line-through' : 'none',
                    color: todo.is_complete ? '#718096' : 'inherit',
                  }}
                >
                  {todo.task}
                </span>
              </div>
              <button
                onClick={() => deleteTodo(todo.id)}
                style={{
                  backgroundColor: '#e53e3e',
                  padding: '0.25rem 0.5rem',
                }}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default TodoList;