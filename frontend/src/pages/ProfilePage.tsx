import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { 
  User as UserIcon, Camera, Plus, Trash2, 
  Check, AlertCircle, Shield, KeyRound, Save
} from 'lucide-react';
import { api } from '../services/api';
import { SkillTag } from '../components/SkillTag';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const ProfilePage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form states
  const [username, setUsername] = useState('');
  const [education, setEducation] = useState('');
  const [qualifications, setQualifications] = useState('');
  const [careerInterests, setCareerInterests] = useState('');
  const [preferredFields, setPreferredFields] = useState('');
  const [careerGoals, setCareerGoals] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Entry Level');
  const [about, setAbout] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkillInput, setNewSkillInput] = useState('');

  // Password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadProfile = async () => {
    try {
      const data = await api.getProfile();
      setProfile(data);
      setUsername(data.username || '');
      setEducation(data.education || '');
      setQualifications(data.qualifications || '');
      setCareerInterests(data.career_interests || '');
      setPreferredFields(data.preferred_fields || '');
      setCareerGoals(data.career_goals || '');
      setExperienceLevel(data.experience_level || 'Entry Level');
      setAbout(data.about || '');
      setSkills(data.current_skills || []);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: 'Failed to load profile data.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    try {
      const updated = await api.updateProfile({
        username,
        education,
        qualifications,
        career_interests: careerInterests,
        preferred_fields: preferredFields,
        career_goals: careerGoals,
        experience_level: experienceLevel,
        about
      });
      setProfile(updated);
      setStatusMessage({ type: 'success', text: 'Profile changes saved successfully.' });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const formData = new FormData();
      formData.append('file', file);
      try {
        const res = await api.uploadAvatar(formData);
        setProfile((prev: any) => ({ ...prev, avatar_url: res.avatar_url }));
        setStatusMessage({ type: 'success', text: 'Profile picture updated.' });
      } catch (err: any) {
        setStatusMessage({ type: 'error', text: err.message || 'Failed to upload photo.' });
      }
    }
  };

  const handleAddSkill = async () => {
    if (!newSkillInput.trim()) return;
    try {
      await api.addUserSkill({ skill_name: newSkillInput.trim(), proficiency: 'Intermediate' });
      setSkills([...skills, newSkillInput.trim()]);
      setNewSkillInput('');
      loadProfile(); // refresh completion
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to add skill.' });
    }
  };

  const handleRemoveSkill = async (skillName: string) => {
    try {
      await api.removeUserSkill(skillName);
      setSkills(skills.filter(s => s !== skillName));
      loadProfile(); // refresh completion
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to remove skill.' });
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    try {
      await api.changePassword({ current_password: currentPassword, new_password: newPassword });
      setPasswordMsg({ type: 'success', text: 'Password changed successfully.' });
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      setPasswordMsg({ type: 'error', text: err.message || 'Password update failed.' });
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('Are you sure you want to permanently delete your account? All saved profiles, roadmaps, and resumes will be eradicated.')) {
      try {
        await api.deleteAccount();
        logout();
        navigate('/');
      } catch (err: any) {
        alert(err.message || 'Failed to delete account.');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-dark-bg text-brand-text dark:text-dark-text">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-brand-primary dark:border-dark-accentBlue border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-dark-bg text-brand-text dark:text-dark-text transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 space-y-6 max-w-5xl mx-auto w-full">
          {/* Top Title & Completion */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-brand-border dark:border-dark-border">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-brand-primary dark:text-dark-text">
                User Profile
              </h1>
              <p className="text-xs text-brand-textMuted dark:text-dark-textMuted mt-0.5">
                Manage your credentials, validated skills, and career orientation parameters.
              </p>
            </div>

            {/* Profile Completion Indicator */}
            <div className="flex items-center gap-3 bg-white dark:bg-dark-card border border-brand-border dark:border-dark-border px-3.5 py-2 rounded-lg shadow-subtle">
              <div className="text-right">
                <div className="text-xs font-semibold text-brand-primary dark:text-dark-accentBlue">
                  {profile?.profile_completion || 25}% Complete
                </div>
                <div className="text-[10px] text-brand-textMuted dark:text-dark-textMuted">Profile Depth</div>
              </div>
              <div className="w-12 bg-slate-100 dark:bg-dark-bg rounded-full h-2">
                <div 
                  className="bg-brand-primary dark:bg-dark-accentBlue h-2 rounded-full transition-all"
                  style={{ width: `${profile?.profile_completion || 25}%` }}
                ></div>
              </div>
            </div>
          </div>

          {statusMessage && (
            <div className={`p-3 rounded-md text-xs flex items-center gap-2 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
            }`}>
              {statusMessage.type === 'success' ? <Check className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Profile Card Header with Avatar */}
          <div className="p-6 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle flex flex-col sm:flex-row items-center gap-6">
            <div className="relative group">
              <div className="w-20 h-20 rounded-full bg-brand-primary dark:bg-brand-secondary text-white flex items-center justify-center font-bold text-2xl overflow-hidden border-2 border-brand-border dark:border-dark-border">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  profile?.full_name?.charAt(0).toUpperCase() || 'U'
                )}
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 p-1.5 rounded-full bg-brand-secondary text-white shadow-subtle hover:opacity-90 transition"
                title="Change Avatar"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>

            <div className="space-y-1 text-center sm:text-left flex-1">
              <h2 className="text-lg font-bold text-brand-primary dark:text-dark-text">
                {profile?.full_name}
              </h2>
              <div className="text-xs text-brand-textMuted dark:text-dark-textMuted flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <span>@{profile?.username || 'user'}</span>
                <span>•</span>
                <span>{profile?.email}</span>
                <span>•</span>
                <span className="capitalize">{profile?.experience_level}</span>
              </div>
            </div>
          </div>

          {/* Skills Management Card */}
          <div className="p-6 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-brand-border dark:border-dark-border">
              <div>
                <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text">
                  Current Skills ({skills.length})
                </h3>
                <p className="text-[11px] text-brand-textMuted dark:text-dark-textMuted">
                  Skills are actively used to benchmark career alignment scores and roadmap stages.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <SkillTag
                  key={s}
                  name={s}
                  onRemove={() => handleRemoveSkill(s)}
                />
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <input
                type="text"
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                placeholder="Add skill (e.g. Scikit-Learn, PyTorch, Docker)..."
                className="flex-1 max-w-sm px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-brand-primary hover:bg-brand-secondary dark:bg-brand-secondary rounded-md shadow-subtle transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add Skill
              </button>
            </div>
          </div>

          {/* Edit Profile Form */}
          <form onSubmit={handleSaveProfile} className="p-6 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-4">
            <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text pb-2 border-b border-brand-border dark:border-dark-border">
              Personal & Academic Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                  Experience Level
                </label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
                >
                  <option value="Entry Level">Entry Level (0-2 years)</option>
                  <option value="Mid Level">Mid Level (3-5 years)</option>
                  <option value="Senior">Senior (5+ years)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                  Education
                </label>
                <input
                  type="text"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="e.g. Bachelor of Science in Computer Science"
                  className="w-full px-3 py-2 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                  Qualifications & Certifications
                </label>
                <input
                  type="text"
                  value={qualifications}
                  onChange={(e) => setQualifications(e.target.value)}
                  placeholder="e.g. AWS Certified Cloud Practitioner, TensorFlow Developer"
                  className="w-full px-3 py-2 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                  Career Interests
                </label>
                <input
                  type="text"
                  value={careerInterests}
                  onChange={(e) => setCareerInterests(e.target.value)}
                  placeholder="e.g. Machine Learning, Data Science, AI Systems"
                  className="w-full px-3 py-2 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                  Preferred Industry Fields
                </label>
                <input
                  type="text"
                  value={preferredFields}
                  onChange={(e) => setPreferredFields(e.target.value)}
                  placeholder="e.g. FinTech, Healthcare, Autonomous Vehicles"
                  className="w-full px-3 py-2 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                Career Goals
              </label>
              <input
                type="text"
                value={careerGoals}
                onChange={(e) => setCareerGoals(e.target.value)}
                placeholder="e.g. Land a role as an AI Engineer or Data Scientist in the next 6 months"
                className="w-full px-3 py-2 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                About / Professional Summary
              </label>
              <textarea
                rows={3}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="Brief summary of your background, technical interests, and focus areas..."
                className="w-full px-3 py-2 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-md text-xs font-medium text-white bg-brand-primary hover:bg-brand-secondary dark:bg-brand-secondary shadow-subtle transition disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>

          {/* Security & Password Card (if non-google user) */}
          {!user?.is_google_user && (
            <div className="p-6 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-4">
              <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text pb-2 border-b border-brand-border dark:border-dark-border flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-brand-secondary dark:text-dark-accentBlue" />
                Change Password
              </h3>

              {passwordMsg && (
                <div className={`p-2.5 rounded text-xs ${
                  passwordMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'
                }`}>
                  {passwordMsg.text}
                </div>
              )}

              <form onSubmit={handleChangePassword} className="space-y-3 max-w-sm">
                <div>
                  <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-brand-text dark:text-dark-text mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-brand-primary dark:bg-brand-secondary rounded-md"
                >
                  Update Password
                </button>
              </form>
            </div>
          )}

          {/* Danger Zone: Delete Account */}
          <div className="p-6 bg-rose-50/50 dark:bg-rose-950/20 rounded-xl border border-rose-200 dark:border-rose-900 shadow-subtle space-y-3">
            <h3 className="text-sm font-semibold text-rose-900 dark:text-rose-300">
              Account Management & Data Privacy
            </h3>
            <p className="text-xs text-rose-700 dark:text-rose-400">
              Permanently delete your account, saved roadmaps, verified skills, and resume archives. This operation is immediate and irreversible.
            </p>
            <button
              type="button"
              onClick={handleDeleteAccount}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-md transition shadow-subtle"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete My Account
            </button>
          </div>

        </main>
      </div>
    </div>
  );
};
