import { useState, useEffect, type FormEvent } from 'react'
import { Check, Plus, Trash2, Wrench, ClipboardList } from 'lucide-react'

type Task = { id: string, title: string, done: boolean }
const storageKey = 'autoserviss.tasks'
const filters = ['Visi', 'Aktīvie', 'Pabeigtie'] as const

function loadTasks(): Task[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    if (Array.isArray(saved)) {
      return saved.filter(t => typeof t?.id === 'string' &&
        typeof t.title === 'string' && typeof t.done === 'boolean')
    }
  } catch {
    // The browser may block access to local storage.
  }
  return []
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks)
  const [title, setTitle] = useState('')
  const [filter, setFilter] = useState<typeof filters[number]>('Visi')
  const [saveError, setSaveError] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(tasks))
      setSaveError(false)
    } catch {
      setSaveError(true)
    }
  }, [tasks])

  const done = tasks.filter(task => task.done).length
  const progress = tasks.length ? Math.round(done / tasks.length * 100) : 0
  const visible = tasks.filter(task =>
    filter === 'Visi' || task.done === (filter === 'Pabeigtie'))

  function addTask(event: FormEvent) {
    event.preventDefault()
    if (!title.trim()) return
    const task = { id: crypto.randomUUID(), title: title.trim(), done: false }
    setTasks([task, ...tasks])
    setTitle('')
    setFilter('Visi')
  }

  function toggleTask(id: string) {
    setTasks(tasks.map(task => task.id === id ? { ...task, done: !task.done } : task))
  }

  return <>
    <header className="bg-slate-900 text-white">
      <div className="wrap flex items-center gap-3 py-4 font-bold text-lg">
        <span className="bg-teal-300 text-slate-900 rounded-xl p-2"><Wrench size={21}/></span>
        Autoserviss
      </div>
    </header>
    <main className="wrap py-8 sm:py-12">
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Uzdevumu saraksts</h1>
      <div className="mt-6 flex justify-between text-sm font-medium text-slate-600" aria-live="polite">
        <span>Pabeigti {done} no {tasks.length}</span>
        <strong className="text-teal-700">{progress}%</strong>
      </div>
      <div className="mt-2 rounded-full bg-slate-200 overflow-hidden">
        <div className="h-2 bg-teal-600 rounded-full transition-all" style={{width: progress + '%'}}/>
      </div>
      <form className="flex flex-wrap gap-3 my-7" onSubmit={addTask}>
        <input aria-label="Jauns uzdevums" placeholder="Ievadi jaunu uzdevumu…" maxLength={160}
          value={title} onChange={e => setTitle(e.target.value)}
          className="bg-white border border-slate-300 rounded-xl flex-1 min-w-0 basis-48 px-4 py-3"/>
        <button className="flex items-center justify-center gap-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-semibold px-5 py-3 grow sm:grow-0">
          <Plus size={19}/> Pievienot
        </button>
      </form>
      {saveError && <p role="alert">Neizdevās saglabāt izmaiņas pārlūkā.</p>}
      <section aria-label="Uzdevumi" className="bg-white rounded-2xl shadow-sm border border-slate-200">
        <div className="flex gap-1 p-3 border-b border-slate-200">
          {filters.map(name => <button key={name} onClick={() => setFilter(name)}
            aria-pressed={name === filter}
            className="text-sm font-semibold px-3 py-2 rounded-lg text-slate-600 hover:bg-slate-100 aria-pressed:bg-teal-50 aria-pressed:text-teal-800">
            {name}
          </button>)}
        </div>
        <ul className="divide-y divide-slate-100">
          {visible.map(task => <li key={task.id} className="flex items-center gap-3 px-4 sm:px-6 py-3">
            <label className="flex items-center gap-4 flex-1 cursor-pointer min-w-0 py-2">
              <span className="relative shrink-0">
                <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)}
                  className="block appearance-none size-6 rounded-lg border-2 border-slate-300 cursor-pointer checked:bg-teal-600 checked:border-teal-600"/>
                {task.done && <Check size={17} strokeWidth={3} className="absolute inset-0 m-auto text-white pointer-events-none"/>}
              </span>
              <span className={'wrap-anywhere ' + (task.done ? 'line-through text-slate-500' : 'font-medium')}>{task.title}</span>
            </label>
            <button aria-label={'Dzēst ' + task.title} onClick={() => setTasks(tasks.filter(t => t.id !== task.id))}
              className="p-2.5 text-slate-500 rounded-lg hover:text-red-600 hover:bg-red-50"><Trash2 size={18}/></button>
          </li>)}
        </ul>
        {!visible.length && <div className="py-12 text-center text-slate-500">
          <ClipboardList className="mx-auto mb-3" size={32}/>
          {tasks.length ? 'Šajā sadaļā nav uzdevumu.' : 'Pievieno pirmo uzdevumu.'}
        </div>}
      </section>
    </main>
  </>
}
