"use client";
import { useState, useEffect } from "react";

type Habit = {
  id: string;
  name: string;
  targetDays: number;
  completedDates: string[];
};

export default function Home() {
//   const [habits, setHabits] = useState<Habit[]>(() => {
//   if (typeof window !== "undefined") {
//     const saved = localStorage.getItem("habits");
//     return saved ? JSON.parse(saved) : [];
//   }
//   return [];
// });
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [newHabit, setNewHabit] = useState("");
  const [targetDays, setTargetDays] = useState(7);
  
  // Load habits
  useEffect(() => {
    const saved = localStorage.getItem("habits");
      if (saved) {
        setHabits(JSON.parse(saved));
      }
      setIsLoaded(true);
  }, []);

  useEffect(() => {
  if (isLoaded) {
    localStorage.setItem("habits", JSON.stringify(habits));
  }
}, [habits, isLoaded]);

  // // Save habits
  // useEffect(() => {
  //   if (habits !== null) {
  //     localStorage.setItem("habits", JSON.stringify(habits));
  //   }
  // }, [habits]);

  // Add habit
  function addHabit() {
    if (!newHabit.trim()) return;

    const habit: Habit = {
      id: Date.now().toString(),
      name: newHabit,
      targetDays: targetDays || 7,
      completedDates: [],
    };

    setHabits([...(habits || []), habit]);
    setNewHabit("");
    setTargetDays(7);
  }

  // Mark done
  function markDone(id: string) {
    const today = new Date().toISOString().split("T")[0];

    const updated = habits?.map((habit) => {
      if (habit.id === id) {
        if (!habit.completedDates.includes(today)) {
          return {
            ...habit,
            completedDates: [...habit.completedDates, today],
          };
        }
      }
      return habit;
    });

    setHabits(updated || []);
  }

  // Calculate streak
  function calculateStreak(dates: string[]) {
    let streak = 0;
    const current = new Date();

    while (true) {
      const dateStr = current.toISOString().split("T")[0];

      if (dates.includes(dateStr)) {
        streak++;
        current.setDate(current.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }

  if (habits === null) return null;

  function getDays(n: number) {
  const days = [];

  for (let i = n-1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }

  return days;
}

if (!isLoaded) return null;

  return (
    <main className="min-h-screen bg-[#0b0f1a] text-white p-6">
      <div className="flex flex-wrap gap-2 mt-2 mb-2 items-center">
        <div className="w-15 h-15 flex items-center justify-center bg-orange-500/20 rounded-lg">
          🔥
        </div>
         <h1 className="text-3xl font-bold">StreakBoost</h1>
      </div>

      <h1 className="text-4xl mb-8 text-center">
        🔥 Your growth 🔥
      </h1>

      {/* Add Habit */}
      <div className="mb-6 flex gap-2">
        <input
          value={newHabit}
          onChange={(e) => setNewHabit(e.target.value)}
          placeholder="New habit..."
          className="px-3 py-2 rounded bg-zinc-800 text-white"
        />

        <input
          type="number"
          value={targetDays}
          onChange={(e) => setTargetDays(Number(e.target.value))}
          className="w-20 px-2 py-2 rounded bg-zinc-800 text-white"
          placeholder="Days"
        />

        <button
          onClick={addHabit}
          className="px-4 py-2 bg-orange-500 rounded"
        >
          Add
        </button>
      </div>

      {/* Habit List */}
      <div className="space-y-4">
        {habits.map((habit) => (
          <div
            key={habit.id}
            className="bg-[#111827] border border-zinc-800 p-5 rounded-2xl shadow-lg"
          >
            {(() => {
              const streak = calculateStreak(habit.completedDates);
              const progress = Math.min(streak, habit.targetDays);
              const percent = (progress / habit.targetDays) * 100;

              return (
                <div className="flex items-center gap-4 mb-2">
      
                  {/* 🔥 Ring */}
                  <div className="relative w-14 h-14">
                    <div className="absolute inset-0 rounded-full border-4 border-zinc-700" />
         
                    <div
                      className="absolute inset-0 rounded-full border-4 border-orange-500"
                      style={{
                        clipPath: `inset(${100 - percent}% 0 0 0)`
                      }}
                    />

                    <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold">
                      {progress}
                    </div>
                  </div>

                  {/* 📄 Text */}
                  <div>
                    <h2 className="text-lg font-semibold">{habit.name}</h2>
                    <p className="text-xs text-gray-400">
                      {progress} / {habit.targetDays} days
                    </p>
                  </div>

                </div>
              );
            })()}

            {/* streak */}

            <div className="flex flex-wrap gap-2 mt-2">
              {getDays(habit.targetDays).reverse().map((day) => {
                const done = habit.completedDates.includes(day);
                return (
                  <div
                    key={day}
                    className={`w-5 h-5 rounded-full border ${
                     done ? "bg-orange-500 border-orange-500" : "bg-zinc-700"
                   }`}
                  />
                );
              })}
            </div>

            <button
              onClick={() => markDone(habit.id)}
              className="mt-4 w-full py-2 bg-orange-500 hover:bg-orange-600 rounded-lg"
            >
              Mark Done
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}