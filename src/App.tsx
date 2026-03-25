import { useState, useEffect } from 'react';

// ==========================================
// 1. TYPES & INTERFACES
// ==========================================
type Priority = 'low' | 'medium' | 'high';
type FilterType = 'all' | 'active' | 'completed';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  priority: Priority;
}

interface TodoItemProps {
  todo: Todo;
  toggleComplete: (id: number) => void;
  deleteTodo: (id: number) => void;
}

// ==========================================
// 2. CHILD COMPONENT: TodoItem
// ==========================================
function TodoItem({ todo, toggleComplete, deleteTodo }: TodoItemProps) {
  const getPriorityColor = (p: Priority) => {
    switch (p) {
      case 'high': return 'bg-rose-500/20 text-rose-300 border-rose-500/50';
      case 'medium': return 'bg-amber-500/20 text-amber-300 border-amber-500/50';
      case 'low': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50';
    }
  };

  return (
    <li
      className={`group flex items-center justify-between p-3 border rounded-lg transition-all duration-300 ${
        todo.completed
          ? 'bg-slate-800/30 border-slate-700/30 opacity-60'
          : 'bg-slate-800/80 border-cyan-800/40 hover:border-cyan-500/50 hover:shadow-md hover:shadow-cyan-900/20'
      }`}
    >
      <div className="flex items-center gap-4 flex-1 cursor-pointer" onClick={() => toggleComplete(todo.id)}>
        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
          todo.completed ? 'border-teal-500 bg-teal-500/20' : 'border-cyan-600 group-hover:border-cyan-400'
        }`}>
          {todo.completed && (
            <svg className="w-3 h-3 text-teal-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          )}
        </div>

        <div className="flex flex-col">
          <span className={`text-sm ${todo.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
            {todo.text}
          </span>
          <span className={`text-[10px] uppercase font-bold px-2 py-0.5 mt-1 rounded border inline-block w-max ${getPriorityColor(todo.priority)}`}>
            {todo.priority}
          </span>
        </div>
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation(); 
          deleteTodo(todo.id);
        }}
        className="text-slate-500 hover:text-rose-400 p-2 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
        aria-label="Delete task"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
      </button>
    </li>
  );
}

// ==========================================
// 3. MAIN COMPONENT: App
// ==========================================
export default function App() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const savedTodos = localStorage.getItem('deep-sea-todos');
    if (savedTodos) return JSON.parse(savedTodos);
    return [];
  });
  
  const [inputValue, setInputValue] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [filter, setFilter] = useState<FilterType>('all');
  const [isShaking, setIsShaking] = useState(false);

  useEffect(() => {
    localStorage.setItem('deep-sea-todos', JSON.stringify(todos));
  }, [todos]);

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputValue.trim()) {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 400); 
      return;
    }

    const newTodo: Todo = {
      id: Date.now(),
      text: inputValue.trim(),
      completed: false,
      priority: priority,
    };

    setTodos([newTodo, ...todos]); 
    setInputValue(''); 
  };

  const toggleComplete = (id: number) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  // New function to delete all tasks
  const deleteAllTodos = () => {
    if (todos.length === 0) return;
    if (window.confirm("Are you sure you want to plunge all tasks into the abyss? This cannot be undone.")) {
      setTodos([]);
    }
  };
  
  const totalTodos = todos.length;
  const completedTodos = todos.filter(t => t.completed).length;
  const progress = totalTodos === 0 ? 0 : Math.round((completedTodos / totalTodos) * 100);

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-cyan-950 to-teal-950 flex items-center justify-center p-4 text-slate-200 font-sans">
      <div className="bg-slate-900/60 backdrop-blur-lg border border-cyan-800/50 rounded-2xl shadow-2xl shadow-cyan-900/20 p-6 w-full max-w-lg">
        
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-300 mb-6 text-center tracking-wide">
          Task Manager
        </h1>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-cyan-200/70 mb-2">
            <span>Exploration Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-3 border border-slate-700 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-cyan-500 to-teal-400 h-3 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleAddTodo} className={`flex flex-col gap-3 mb-6 ${isShaking ? 'animate-shake' : ''}`}>
          <div className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Dive into a new task..."
              className="flex-1 px-4 py-3 bg-slate-800/50 border border-cyan-800/50 rounded-lg text-cyan-50 placeholder-cyan-600/50 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-colors"
            />
            <select 
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="px-3 py-3 bg-slate-800/50 border border-cyan-800/50 rounded-lg text-cyan-200 focus:outline-none focus:border-cyan-400 cursor-pointer"
            >
              <option value="low">Low</option>
              <option value="medium">Med</option>
              <option value="high">High</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-slate-900 font-bold rounded-lg shadow-lg shadow-cyan-900/50 transition-all cursor-pointer"
          >
            Add Task
          </button>
        </form>

        {/* Filters and Delete All Button */}
        <div className="flex justify-between items-center gap-4 mb-6">
          <div className="flex flex-1 p-1 bg-slate-800/50 rounded-lg border border-cyan-900/30">
            {(['all', 'active', 'completed'] as FilterType[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`flex-1 py-1.5 px-3 rounded-md text-sm font-medium capitalize transition-colors cursor-pointer ${
                  filter === f 
                    ? 'bg-cyan-500/20 text-cyan-300 shadow-sm' 
                    : 'text-slate-400 hover:text-cyan-200 hover:bg-slate-700/50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <button
            onClick={deleteAllTodos}
            disabled={todos.length === 0}
            className="px-4 py-2 text-sm font-medium text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label="Delete all tasks"
          >
            Delete All
          </button>
        </div>

        {/* Todo List */}
        <ul className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          {filteredTodos.length === 0 ? (
            <div className="text-center py-8 text-cyan-700/50 flex flex-col items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
              <p>The depths are clear.</p>
            </div>
          ) : (
            filteredTodos.map((todo) => (
              <TodoItem 
                key={todo.id} 
                todo={todo} 
                toggleComplete={toggleComplete} 
                deleteTodo={deleteTodo} 
              />
            ))
          )}
        </ul>
      </div>
    </div>
  );
}