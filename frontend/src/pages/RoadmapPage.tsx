import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { 
  Map, CheckCircle, Circle, Plus, Trash2, 
  ExternalLink, Layers, Sparkles, BookOpen, Clock
} from 'lucide-react';
import { api } from '../services/api';
import { Roadmap, RoadmapTask, JobRole } from '../types';

export const RoadmapPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const roleSlug = searchParams.get('role_slug') || '';

  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [roles, setRoles] = useState<JobRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStage, setActiveStage] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');

  // Custom task modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTaskStage, setNewTaskStage] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Beginner');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskSkill, setNewTaskSkill] = useState('');
  const [newTaskUrl, setNewTaskUrl] = useState('');

  const loadRoadmap = (targetSlug?: string) => {
    setLoading(true);
    api.getRoadmap(targetSlug || roleSlug)
      .then(res => setRoadmap(res))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api.getCareers().then(res => setRoles(res)).catch(() => {});
    loadRoadmap(roleSlug);
  }, [roleSlug]);

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const slug = e.target.value;
    setSearchParams({ role_slug: slug });
  };

  const handleToggleTask = async (taskId: number) => {
    try {
      const res = await api.toggleRoadmapTask(taskId);
      if (roadmap) {
        const updateTasks = (list: RoadmapTask[]) =>
          list.map(t => t.id === taskId ? { ...t, is_completed: res.is_completed } : t);

        setRoadmap({
          ...roadmap,
          completion_percentage: res.completion_percentage,
          completed_tasks: res.completed_tasks,
          tasks_by_stage: {
            Beginner: updateTasks(roadmap.tasks_by_stage.Beginner || []),
            Intermediate: updateTasks(roadmap.tasks_by_stage.Intermediate || []),
            Advanced: updateTasks(roadmap.tasks_by_stage.Advanced || []),
          }
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    if (!window.confirm('Delete this task from your roadmap?')) return;
    try {
      const res = await api.deleteRoadmapTask(taskId);
      if (roadmap) {
        const filterTasks = (list: RoadmapTask[]) => list.filter(t => t.id !== taskId);
        setRoadmap({
          ...roadmap,
          completion_percentage: res.completion_percentage,
          total_tasks: roadmap.total_tasks - 1,
          tasks_by_stage: {
            Beginner: filterTasks(roadmap.tasks_by_stage.Beginner || []),
            Intermediate: filterTasks(roadmap.tasks_by_stage.Intermediate || []),
            Advanced: filterTasks(roadmap.tasks_by_stage.Advanced || []),
          }
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roadmap || !newTaskTitle.trim()) return;

    try {
      const created = await api.addCustomTask(roadmap.id, {
        stage: newTaskStage,
        title: newTaskTitle.trim(),
        description: newTaskDesc.trim() || undefined,
        skill_name: newTaskSkill.trim() || undefined,
        resource_url: newTaskUrl.trim() || undefined
      });

      const updatedStageList = [...(roadmap.tasks_by_stage[newTaskStage] || []), created];
      setRoadmap({
        ...roadmap,
        total_tasks: roadmap.total_tasks + 1,
        tasks_by_stage: {
          ...roadmap.tasks_by_stage,
          [newTaskStage]: updatedStageList
        }
      });

      setShowAddModal(false);
      setNewTaskTitle('');
      setNewTaskDesc('');
      setNewTaskSkill('');
      setNewTaskUrl('');
    } catch (err) {
      console.error(err);
    }
  };

  const stages: ('Beginner' | 'Intermediate' | 'Advanced')[] = ['Beginner', 'Intermediate', 'Advanced'];

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-dark-bg text-brand-text dark:text-dark-text transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 space-y-6 max-w-5xl mx-auto w-full">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-brand-border dark:border-dark-border">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-brand-primary dark:text-dark-text flex items-center gap-2">
                <Map className="w-5 h-5 text-brand-secondary dark:text-dark-accentBlue" />
                Personalized Learning Roadmap
              </h1>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted mt-0.5">
                Structured 3-stage mastery trajectory with actionable milestones and persistent progress tracking.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-brand-textMuted dark:text-dark-textMuted">Role:</label>
              <select
                value={roleSlug || (roadmap?.target_role ? roles.find(r => r.title === roadmap.target_role)?.slug : '')}
                onChange={handleRoleChange}
                className="px-3 py-1.5 text-xs font-semibold rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-card text-brand-primary dark:text-dark-text"
              >
                {roles.map(r => (
                  <option key={r.slug} value={r.slug}>{r.title}</option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex justify-center">
              <div className="w-8 h-8 border-2 border-brand-primary dark:border-dark-accentBlue border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : !roadmap ? (
            <div className="p-8 text-center text-xs text-brand-textMuted bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border">
              Select a target role above to initialize your learning roadmap.
            </div>
          ) : (
            <>
              {/* Progress Tracker Card */}
              <div className="p-6 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-2 border-b border-brand-border dark:border-dark-border">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-secondary dark:text-dark-accentBlue">
                      Active Curriculum
                    </span>
                    <h2 className="text-lg font-bold text-brand-text dark:text-dark-text">
                      {roadmap.title}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAddModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-brand-primary hover:bg-brand-secondary dark:bg-brand-secondary rounded-md shadow-subtle transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Custom Task
                  </button>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-brand-textMuted dark:text-dark-textMuted font-medium">
                      Curriculum Progress ({roadmap.completed_tasks} of {roadmap.total_tasks} milestones completed)
                    </span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {Math.round(roadmap.completion_percentage)}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-dark-bg rounded-full h-2.5">
                    <div 
                      className="bg-emerald-600 dark:bg-emerald-500 h-2.5 rounded-full transition-all duration-300"
                      style={{ width: `${roadmap.completion_percentage}%` }}
                    ></div>
                  </div>
                </div>

                {/* Stage Filter Buttons */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map(stg => (
                    <button
                      key={stg}
                      onClick={() => setActiveStage(stg)}
                      className={`px-3 py-1 text-xs font-medium rounded-full border transition ${
                        activeStage === stg
                          ? 'bg-brand-primary text-white border-brand-primary dark:bg-brand-secondary dark:border-brand-secondary'
                          : 'bg-white dark:bg-dark-card border-brand-border dark:border-dark-border text-brand-text dark:text-dark-text hover:bg-slate-50'
                      }`}
                    >
                      {stg === 'All' ? 'All Stages' : `Stage: ${stg}`}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3 Stages Render */}
              <div className="space-y-6">
                {stages
                  .filter(stg => activeStage === 'All' || activeStage === stg)
                  .map(stage => {
                    const tasks = roadmap.tasks_by_stage[stage] || [];
                    const stageColor = {
                      Beginner: 'border-l-blue-500',
                      Intermediate: 'border-l-indigo-500',
                      Advanced: 'border-l-teal-500'
                    }[stage];

                    return (
                      <div key={stage} className={`p-6 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border border-l-4 ${stageColor} shadow-subtle space-y-4`}>
                        <div className="flex justify-between items-center pb-2 border-b border-brand-border dark:border-dark-border">
                          <div>
                            <h3 className="text-sm font-bold text-brand-primary dark:text-dark-text">
                              Stage: {stage}
                            </h3>
                            <span className="text-[11px] text-brand-textMuted dark:text-dark-textMuted">
                              {stage === 'Beginner' && 'Foundational programming syntax, version control, and core database queries.'}
                              {stage === 'Intermediate' && 'Framework mastery, data pipelines, domain algorithms, and prototype deployment.'}
                              {stage === 'Advanced' && 'Distributed systems scale, optimization, productionization, and capstone.'}
                            </span>
                          </div>
                          <span className="text-xs font-semibold text-brand-textMuted dark:text-dark-textMuted">
                            {tasks.filter(t => t.is_completed).length}/{tasks.length} Done
                          </span>
                        </div>

                        {tasks.length === 0 ? (
                          <div className="text-xs text-brand-textMuted italic py-2">
                            No tasks scheduled in this stage.
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            {tasks.map(task => (
                              <div
                                key={task.id}
                                className={`p-3.5 rounded-lg border transition flex items-start justify-between gap-3 ${
                                  task.is_completed
                                    ? 'bg-slate-50/50 dark:bg-dark-bg/40 border-emerald-200 dark:border-emerald-800/40 opacity-80'
                                    : 'bg-white dark:bg-dark-bg border-brand-border dark:border-dark-border'
                                }`}
                              >
                                <div className="flex items-start gap-3 flex-1">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleTask(task.id)}
                                    className="mt-0.5 text-brand-primary dark:text-dark-accentBlue hover:opacity-80 transition shrink-0"
                                    title={task.is_completed ? 'Mark incomplete' : 'Mark completed'}
                                  >
                                    {task.is_completed ? (
                                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                                    ) : (
                                      <Circle className="w-4 h-4 text-brand-border dark:text-dark-border" />
                                    )}
                                  </button>

                                  <div className="space-y-0.5">
                                    <div className="flex items-center gap-2">
                                      <span className={`text-xs font-semibold ${task.is_completed ? 'line-through text-brand-textMuted' : 'text-brand-text dark:text-dark-text'}`}>
                                        {task.title}
                                      </span>
                                      {task.skill_name && (
                                        <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-brand-lightblue dark:bg-dark-card border border-brand-border dark:border-dark-border">
                                          {task.skill_name}
                                        </span>
                                      )}
                                    </div>

                                    {task.description && (
                                      <p className="text-[11px] text-brand-textMuted dark:text-dark-textMuted">
                                        {task.description}
                                      </p>
                                    )}

                                    {task.resource_url && (
                                      <a
                                        href={task.resource_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-[11px] text-brand-secondary dark:text-dark-accentBlue hover:underline pt-0.5"
                                      >
                                        <BookOpen className="w-3 h-3" /> Reference Tutorial <ExternalLink className="w-2.5 h-2.5" />
                                      </a>
                                    )}
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteTask(task.id)}
                                  className="text-brand-textMuted hover:text-rose-600 transition p-1"
                                  title="Delete task"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>

              {/* Add Custom Task Modal */}
              {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                  <div className="bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border rounded-xl shadow-card p-6 w-full max-w-md space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-brand-border dark:border-dark-border">
                      <h3 className="text-sm font-bold text-brand-primary dark:text-dark-text">
                        Add Custom Task to Roadmap
                      </h3>
                      <button
                        onClick={() => setShowAddModal(false)}
                        className="text-brand-textMuted hover:text-brand-text"
                      >
                        ✕
                      </button>
                    </div>

                    <form onSubmit={handleCreateTask} className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                          Stage
                        </label>
                        <select
                          value={newTaskStage}
                          onChange={(e: any) => setNewTaskStage(e.target.value)}
                          className="w-full px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                          Task Title
                        </label>
                        <input
                          type="text"
                          required
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          placeholder="e.g. Build end-to-end FastAPI service with pytest"
                          className="w-full px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                          Target Skill (optional)
                        </label>
                        <input
                          type="text"
                          value={newTaskSkill}
                          onChange={(e) => setNewTaskSkill(e.target.value)}
                          placeholder="e.g. Docker, PyTorch, SQL"
                          className="w-full px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                          Resource URL (optional)
                        </label>
                        <input
                          type="url"
                          value={newTaskUrl}
                          onChange={(e) => setNewTaskUrl(e.target.value)}
                          placeholder="https://..."
                          className="w-full px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                          Description (optional)
                        </label>
                        <textarea
                          rows={2}
                          value={newTaskDesc}
                          onChange={(e) => setNewTaskDesc(e.target.value)}
                          placeholder="Instructions, practice specs, or notes..."
                          className="w-full px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text"
                        />
                      </div>

                      <div className="pt-2 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowAddModal(false)}
                          className="px-3 py-1.5 text-xs font-medium border border-brand-border rounded-md"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 text-xs font-semibold text-white bg-brand-primary dark:bg-brand-secondary rounded-md"
                        >
                          Save Task
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </>
          )}

        </main>
      </div>
    </div>
  );
};
