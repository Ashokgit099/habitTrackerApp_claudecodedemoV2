import { useEffect, useMemo, useState } from 'react';

const APP_NAME = 'Daily Wins';
const ACCENT = '#6366f1';
const STORAGE_KEY = 'daily-wins-habits';
const LANGUAGE_KEY = 'daily-wins-lang';
const categories = ['Fitness', 'Mindfulness', 'Learning', 'Productivity'];
const languages = ['en', 'es', 'fr', 'ja'];

const translations = {
  en: {
    appTitle: 'Daily Wins',
    tagline: 'Build healthy habits and keep the streak alive',
    addHabit: 'Add habit',
    editHabit: 'Edit habit',
    habitName: 'Habit name',
    category: 'Category',
    placeholder: 'Enter a habit name',
    create: 'Create',
    update: 'Update',
    delete: 'Delete',
    completeToday: 'Complete today',
    currentStreak: 'Current streak',
    longestStreak: 'Longest streak',
    today: "Today's progress",
    completed: 'Completed',
    totalHabits: 'Habits total',
    emptyState: 'No habits yet. Add your first habit to start tracking wins!',
    progressLabel: 'Daily completion',
    language: 'Language',
    categoryLabel: 'Category',
    noHabits: 'No habits yet',
    checkInToggle: 'Mark complete for today',
    remove: 'Remove',
    confirmDelete: 'Remove',
    cancel: 'Cancel',
  },
  es: {
    appTitle: 'Victorias Diarias',
    tagline: 'Crea hábitos saludables y mantén viva la racha',
    addHabit: 'Agregar hábito',
    editHabit: 'Editar hábito',
    habitName: 'Nombre del hábito',
    category: 'Categoría',
    placeholder: 'Escribe un hábito',
    create: 'Crear',
    update: 'Actualizar',
    delete: 'Eliminar',
    completeToday: 'Completar hoy',
    currentStreak: 'Racha actual',
    longestStreak: 'Mayor racha',
    today: 'Progreso de hoy',
    completed: 'Completados',
    totalHabits: 'Hábitos totales',
    emptyState: 'Aún no hay hábitos. ¡Agrega tu primer hábito para empezar!',
    progressLabel: 'Cumplimiento diario',
    language: 'Idioma',
    categoryLabel: 'Categoría',
    noHabits: 'No hay hábitos',
    checkInToggle: 'Marcar completo hoy',
    remove: 'Quitar',
    confirmDelete: 'Eliminar',
    cancel: 'Cancelar',
  },
  fr: {
    appTitle: 'Gains Quotidiens',
    tagline: 'Créez des habitudes saines et gardez la série',
    addHabit: 'Ajouter une habitude',
    editHabit: 'Modifier une habitude',
    habitName: 'Nom de l’habitude',
    category: 'Catégorie',
    placeholder: 'Entrez une habitude',
    create: 'Créer',
    update: 'Mettre à jour',
    delete: 'Supprimer',
    completeToday: 'Terminer aujourd’hui',
    currentStreak: 'Série actuelle',
    longestStreak: 'Meilleure série',
    today: 'Progrès du jour',
    completed: 'Terminés',
    totalHabits: 'Total habitudes',
    emptyState: 'Aucune habitude pour le moment. Ajoutez-en une pour commencer !',
    progressLabel: 'Objectif quotidien',
    language: 'Langue',
    categoryLabel: 'Catégorie',
    noHabits: 'Aucune habitude',
    checkInToggle: 'Marquer terminé aujourd’hui',
    remove: 'Retirer',
    confirmDelete: 'Supprimer',
    cancel: 'Annuler',
  },
  ja: {
    appTitle: 'デイリーウィンズ',
    tagline: '健康的な習慣を作り、継続記録を守ろう',
    addHabit: '習慣を追加',
    editHabit: '習慣を編集',
    habitName: '習慣名',
    category: 'カテゴリ',
    placeholder: '習慣を入力',
    create: '作成',
    update: '更新',
    delete: '削除',
    completeToday: '今日完了',
    currentStreak: '現在の連続日数',
    longestStreak: '最長連続日数',
    today: '今日の進捗',
    completed: '完了',
    totalHabits: '習慣数',
    emptyState: 'まだ習慣がありません。最初の習慣を追加しましょう！',
    progressLabel: '今日の達成率',
    language: '言語',
    categoryLabel: 'カテゴリ',
    noHabits: '習慣がありません',
    checkInToggle: '今日を完了にする',
    remove: '削除',
    confirmDelete: '削除',
    cancel: 'キャンセル',
  },
};

const getDateKey = (date = new Date()) => date.toISOString().split('T')[0];

const buildStreaks = (completedDates) => {
  const sorted = [...new Set(completedDates)].sort();
  const today = getDateKey();
  let longest = 0;
  let current = 0;
  let streak = 0;
  let previous = null;

  sorted.forEach((date) => {
    if (!previous) {
      streak = 1;
    } else {
      const prev = new Date(previous);
      const currentDate = new Date(date);
      const diffDays = Math.round((currentDate - prev) / 86400000);
      if (diffDays === 1) {
        streak += 1;
      } else {
        streak = 1;
      }
    }
    longest = Math.max(longest, streak);
    previous = date;
  });

  if (sorted.length === 0) {
    current = 0;
  } else {
    let pointer = new Date(today);
    current = 0;
    while (true) {
      const key = getDateKey(pointer);
      if (sorted.includes(key)) {
        current += 1;
        pointer.setDate(pointer.getDate() - 1);
      } else {
        break;
      }
    }
  }
  return { current, longest };
};

const loadState = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    return [];
  }
};

const loadLanguage = () => {
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY);
    return languages.includes(saved) ? saved : 'en';
  } catch (error) {
    return 'en';
  }
};

const saveState = (habits, language) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  localStorage.setItem(LANGUAGE_KEY, language);
};

function App() {
  const [habits, setHabits] = useState([]);
  const [language, setLanguage] = useState('en');
  const [name, setName] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [editing, setEditing] = useState(null);
  const [showConfirm, setShowConfirm] = useState(null);

  useEffect(() => {
    setHabits(loadState());
    setLanguage(loadLanguage());
  }, []);

  useEffect(() => {
    saveState(habits, language);
  }, [habits, language]);

  const tr = translations[language];
  const today = getDateKey();

  const habitsWithStreaks = useMemo(
    () =>
      habits.map((habit) => {
        const { current, longest } = buildStreaks(habit.completedDates || []);
        return { ...habit, currentStreak: current, longestStreak: longest };
      }),
    [habits]
  );

  const completedCount = habitsWithStreaks.filter((habit) => habit.completedDates?.includes(today)).length;
  const progress = habits.length ? Math.round((completedCount / habits.length) * 100) : 0;

  const totalCompletions = habits.reduce((sum, habit) => sum + (habit.completedDates?.length || 0), 0);

  const resetForm = () => {
    setName('');
    setCategory(categories[0]);
    setEditing(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!name.trim()) return;

    if (editing) {
      setHabits((prev) =>
        prev.map((item) =>
          item.id === editing
            ? { ...item, name: name.trim(), category }
            : item
        )
      );
      resetForm();
      return;
    }

    setHabits((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: name.trim(),
        category,
        createdAt: today,
        completedDates: [],
      },
    ]);
    resetForm();
  };

  const handleToggleComplete = (habitId) => {
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id !== habitId) return habit;
        const completed = new Set(habit.completedDates || []);
        if (completed.has(today)) {
          completed.delete(today);
        } else {
          completed.add(today);
        }
        return { ...habit, completedDates: Array.from(completed).sort() };
      })
    );
  };

  const startEditing = (habit) => {
    setName(habit.name);
    setCategory(habit.category);
    setEditing(habit.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (habitId) => {
    setHabits((prev) => prev.filter((habit) => habit.id !== habitId));
    setShowConfirm(null);
  };

  const changeLanguage = (lang) => {
    setLanguage(lang);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">{tr.language}</p>
          <h1>{tr.appTitle}</h1>
          <p className="tagline">{tr.tagline}</p>
        </div>
        <div className="lang-buttons">
          {languages.map((lang) => (
            <button
              key={lang}
              className={lang === language ? 'lang active' : 'lang'}
              onClick={() => changeLanguage(lang)}
              aria-label={`Switch to ${lang}`}
            >
              {lang.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <main className="content">
        <section className="dashboard-card">
          <div className="progress-row">
            <div>
              <p className="section-label">{tr.today}</p>
              <h2>{progress}%</h2>
            </div>
            <p>{completedCount}/{habits.length || 1} {tr.completed}</p>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <div className="stats-grid">
            <div>
              <span>{tr.totalHabits}</span>
              <strong>{habits.length}</strong>
            </div>
            <div>
              <span>{tr.completed}</span>
              <strong>{completedCount}</strong>
            </div>
            <div>
              <span>🏆</span>
              <strong>{totalCompletions}</strong>
            </div>
          </div>
        </section>

        <section className="form-card">
          <h2>{editing ? tr.editHabit : tr.addHabit}</h2>
          <form onSubmit={handleSubmit}>
            <label>
              {tr.habitName}
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={tr.placeholder}
              />
            </label>
            <label>
              {tr.categoryLabel}
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
            <div className="form-actions">
              <button type="submit" className="primary-btn">
                {editing ? tr.update : tr.create}
              </button>
              {editing && (
                <button type="button" className="secondary-btn" onClick={resetForm}>
                  {tr.cancel}
                </button>
              )}
            </div>
          </form>
        </section>

        {habitsWithStreaks.length === 0 ? (
          <section className="empty-state">
            <p>{tr.emptyState}</p>
          </section>
        ) : (
          <section className="habit-grid">
            {habitsWithStreaks.map((habit) => {
              const completeToday = habit.completedDates?.includes(today);
              return (
                <article key={habit.id} className="habit-card">
                  <div className="habit-header">
                    <div>
                      <p className="tiny-label">{habit.category}</p>
                      <h3>{habit.name}</h3>
                    </div>
                    <div className={`streak-chip ${habit.currentStreak > 0 ? 'active' : ''}`}>
                      <span>🔥</span>
                      <span>{habit.currentStreak}</span>
                    </div>
                  </div>

                  <div className="streak-row">
                    <div>
                      <p>{tr.currentStreak}</p>
                      <strong>{habit.currentStreak}</strong>
                    </div>
                    <div>
                      <p>{tr.longestStreak}</p>
                      <strong>{habit.longestStreak}</strong>
                    </div>
                  </div>

                  <button
                    className={completeToday ? 'complete-btn active' : 'complete-btn'}
                    onClick={() => handleToggleComplete(habit.id)}
                  >
                    {completeToday ? `${tr.completeToday}` : tr.completeToday}
                  </button>

                  <div className="card-actions">
                    <button className="text-btn" onClick={() => startEditing(habit)}>{tr.editHabit}</button>
                    <button
                      className="text-btn danger"
                      onClick={() => setShowConfirm(habit.id)}
                    >
                      {tr.delete}
                    </button>
                  </div>

                  {showConfirm === habit.id && (
                    <div className="confirm-overlay">
                      <p>{tr.confirmDelete}?</p>
                      <div>
                        <button className="secondary-btn" onClick={() => setShowConfirm(null)}>{tr.cancel}</button>
                        <button className="primary-btn danger" onClick={() => handleDelete(habit.id)}>{tr.delete}</button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
