import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { savePlan, fetchPlans, updatePlan, removePlan, sanitize, clampNumber } from '../services/firestore';

const PlannerContext = createContext(null);

export function usePlanner() {
  const context = useContext(PlannerContext);
  if (!context) throw new Error('usePlanner must be used within PlannerProvider');
  return context;
}

function generateDailySchedule(totalChapters, examDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exam = new Date(examDate);
  exam.setHours(0, 0, 0, 0);

  const totalDays = Math.max(1, Math.ceil((exam - today) / (1000 * 60 * 60 * 24)));

  if (totalDays <= 2) {
    const schedule = [];
    for (let i = 0; i < Math.max(totalDays, 1); i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i);
      schedule.push({
        date: date.toISOString().split('T')[0],
        chaptersToCover: i === 0 ? `Chapters 1–${totalChapters}` : 'Revision',
        chaptersCount: i === 0 ? totalChapters : 0,
        isCompleted: false,
        isRevision: i > 0,
      });
    }
    return schedule;
  }

  // Subtract 2 days strictly for revision
  const studyDays = totalDays - 2;
  const chaptersPerDay = totalChapters / studyDays;
  const schedule = [];
  let currentChapter = 1;

  for (let i = 0; i < totalDays; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    const isRevision = i >= studyDays;

    if (isRevision) {
      schedule.push({
        date: date.toISOString().split('T')[0],
        chaptersToCover: i === studyDays
          ? 'Revision Day 1 — Review weak areas'
          : 'Revision Day 2 — Final practice',
        chaptersCount: 0,
        isCompleted: false,
        isRevision: true,
      });
    } else {
      const startChapter = Math.ceil(currentChapter);
      const endChapter = Math.min(
        Math.ceil(currentChapter + chaptersPerDay - 0.001),
        totalChapters
      );

      schedule.push({
        date: date.toISOString().split('T')[0],
        chaptersToCover: startChapter === endChapter
          ? `Chapter ${startChapter}`
          : `Chapters ${startChapter}–${endChapter}`,
        chaptersCount: endChapter - startChapter + 1,
        isCompleted: false,
        isRevision: false,
      });
      currentChapter = endChapter + 1;
    }
  }

  return schedule;
}

export function PlannerProvider({ children }) {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(false);

  // Fetch plans from Firestore whenever user changes
  const loadPlans = useCallback(async () => {
    if (!user?.uid) { setPlans([]); return; }
    setPlansLoading(true);
    try {
      const data = await fetchPlans(user.uid);
      setPlans(data);
    } catch (err) {
      console.error('Failed to load plans:', err);
    }
    setPlansLoading(false);
  }, [user?.uid]);

  useEffect(() => { loadPlans(); }, [loadPlans]);

  const createPlan = async (subject, totalChapters, examDate) => {
    if (!user?.uid) return null;
    const cleanSubject = sanitize(subject);
    const cleanChapters = clampNumber(totalChapters, 1, 500);
    const dailySchedule = generateDailySchedule(cleanChapters, examDate);

    const plan = {
      subject: cleanSubject,
      totalChapters: cleanChapters,
      examDate,
      dailySchedule,
    };

    const saved = await savePlan(user.uid, plan);
    setPlans(prev => [...prev, saved]);
    return saved;
  };

  const toggleDay = async (planId, dateStr) => {
    const plan = plans.find(p => p.id === planId);
    if (!plan) return;

    const updatedSchedule = plan.dailySchedule.map(day =>
      day.date === dateStr ? { ...day, isCompleted: !day.isCompleted } : day
    );

    // Optimistic update
    setPlans(prev =>
      prev.map(p => p.id === planId ? { ...p, dailySchedule: updatedSchedule } : p)
    );

    try {
      await updatePlan(planId, { dailySchedule: updatedSchedule });
    } catch (err) {
      console.error('Failed to update plan:', err);
      loadPlans(); // rollback
    }
  };

  const deletePlan = async (planId) => {
    setPlans(prev => prev.filter(p => p.id !== planId));
    try {
      await removePlan(planId);
    } catch (err) {
      console.error('Failed to delete plan:', err);
      loadPlans();
    }
  };

  const getProgress = (plan) => {
    if (!plan?.dailySchedule?.length) return 0;
    const completed = plan.dailySchedule.filter(d => d.isCompleted).length;
    return Math.round((completed / plan.dailySchedule.length) * 100);
  };

  const getTodayTasks = () => {
    const today = new Date().toISOString().split('T')[0];
    const tasks = [];
    plans.forEach(plan => {
      const todayTask = plan.dailySchedule?.find(d => d.date === today);
      if (todayTask) {
        tasks.push({ ...todayTask, subject: plan.subject, planId: plan.id });
      }
    });
    return tasks;
  };

  const value = {
    plans,
    plansLoading,
    createPlan,
    toggleDay,
    deletePlan,
    getProgress,
    getTodayTasks,
    refreshPlans: loadPlans,
  };

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}
