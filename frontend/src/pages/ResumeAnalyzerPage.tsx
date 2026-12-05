import React, { useState, useRef } from 'react';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { 
  Upload, FileText, CheckCircle2, AlertCircle, Plus, 
  Trash2, ArrowRight, Sparkles, Check
} from 'lucide-react';
import { api } from '../services/api';
import { SkillTag } from '../components/SkillTag';
import { useNavigate } from 'react-router-dom';

export const ResumeAnalyzerPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<any>(null);
  const [editableSkills, setEditableSkills] = useState<string[]>([]);
  const [newSkillText, setNewSkillText] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleFileSelect = (selectedFile: File) => {
    setError(null);
    const ext = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();
    if (!['.pdf', '.docx', '.doc'].includes(ext)) {
      setError('Unsupported file type. Please upload a PDF or DOCX resume.');
      return;
    }
    setFile(selectedFile);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleUploadAndAnalyze = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);
    setSuccessMessage(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.uploadResume(formData);
      setParsedData(res);
      setEditableSkills(res.extracted_skills || []);
    } catch (err: any) {
      setError(err.message || 'Failed to parse resume document.');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setEditableSkills(editableSkills.filter(s => s !== skillToRemove));
  };

  const handleAddSkill = () => {
    const trimmed = newSkillText.trim();
    if (trimmed && !editableSkills.includes(trimmed)) {
      setEditableSkills([...editableSkills, trimmed]);
      setNewSkillText('');
    }
  };

  const handleConfirmSkills = async () => {
    setConfirming(true);
    setError(null);
    try {
      await api.confirmSkills(editableSkills);
      setSuccessMessage('Skills confirmed and saved to your permanent profile!');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to save confirmed skills.');
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-dark-bg text-brand-text dark:text-dark-text transition-colors">
      <Navbar />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 p-6 md:p-8 space-y-6 max-w-5xl mx-auto w-full">
          {/* Header */}
          <div className="pb-4 border-b border-brand-border dark:border-dark-border">
            <h1 className="text-xl sm:text-2xl font-bold text-brand-primary dark:text-dark-text">
              Resume Analyzer & Skill Extractor
            </h1>
            <p className="text-xs text-brand-textMuted dark:text-dark-textMuted mt-0.5">
              Upload your PDF or DOCX resume. Our deterministic NLP parser categorizes technical proficiencies, education, and credentials into editable skill tags.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Upload Dropzone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition ${
              isDragging
                ? 'border-brand-primary dark:border-dark-accentBlue bg-brand-lightblue/50 dark:bg-dark-bg'
                : 'border-brand-border dark:border-dark-border bg-white dark:bg-dark-card hover:bg-slate-50 dark:hover:bg-dark-bg/40'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc"
              onChange={(e) => e.target.files && e.target.files[0] && handleFileSelect(e.target.files[0])}
              className="hidden"
            />

            <div className="flex flex-col items-center justify-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-brand-lightblue dark:bg-dark-bg flex items-center justify-center text-brand-primary dark:text-dark-accentBlue">
                <Upload className="w-6 h-6" />
              </div>

              <div>
                <p className="text-xs font-semibold text-brand-text dark:text-dark-text">
                  Drag and drop your resume here, or{' '}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-brand-secondary dark:text-dark-accentBlue underline font-semibold"
                  >
                    browse files
                  </button>
                </p>
                <p className="text-[11px] text-brand-textMuted dark:text-dark-textMuted mt-1">
                  Supported formats: PDF, DOCX (Max size: 10MB)
                </p>
              </div>

              {file && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-brand-lightblue dark:bg-dark-bg border border-brand-border dark:border-dark-border text-xs text-brand-text dark:text-dark-text mt-2">
                  <FileText className="w-4 h-4 text-brand-secondary dark:text-dark-accentBlue" />
                  <span className="font-medium">{file.name}</span>
                  <span className="text-[10px] text-brand-textMuted dark:text-dark-textMuted">
                    ({Math.round(file.size / 1024)} KB)
                  </span>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="text-brand-textMuted hover:text-rose-600 ml-2"
                  >
                    ✕
                  </button>
                </div>
              )}

              {file && !parsedData && (
                <button
                  type="button"
                  onClick={handleUploadAndAnalyze}
                  disabled={uploading}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-md text-xs font-medium text-white bg-brand-primary hover:bg-brand-secondary dark:bg-brand-secondary shadow-subtle transition disabled:opacity-50 mt-4"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {uploading ? 'Extracting Skills with NLP...' : 'Analyze Resume'}
                </button>
              )}
            </div>
          </div>

          {/* Parsed Results Section */}
          {parsedData && (
            <div className="space-y-6">
              {/* Document Overview */}
              <div className="p-5 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-brand-border dark:border-dark-border">
                  <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text">
                    Extracted Resume Metadata
                  </h3>
                  <span className="text-[11px] font-medium text-brand-secondary dark:text-dark-accentBlue">
                    {parsedData.filename}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="font-semibold text-brand-text dark:text-dark-text block mb-1">
                      Detected Education Credentials:
                    </span>
                    {parsedData.extracted_education && parsedData.extracted_education.length > 0 ? (
                      <ul className="list-disc list-inside space-y-1 text-brand-textMuted dark:text-dark-textMuted text-[11px]">
                        {parsedData.extracted_education.map((edu: string, i: number) => (
                          <li key={i}>{edu}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-brand-textMuted dark:text-dark-textMuted italic text-[11px]">
                        No specific degree patterns detected.
                      </p>
                    )}
                  </div>

                  <div>
                    <span className="font-semibold text-brand-text dark:text-dark-text block mb-1">
                      Identified Experience Roles:
                    </span>
                    {parsedData.extracted_experience && parsedData.extracted_experience.length > 0 ? (
                      <ul className="list-disc list-inside space-y-1 text-brand-textMuted dark:text-dark-textMuted text-[11px]">
                        {parsedData.extracted_experience.map((exp: string, i: number) => (
                          <li key={i}>{exp}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-brand-textMuted dark:text-dark-textMuted italic text-[11px]">
                        No standard title milestones identified.
                      </p>
                    )}
                  </div>
                </div>

                {parsedData.text_preview && (
                  <div className="pt-2">
                    <span className="text-[11px] font-semibold text-brand-text dark:text-dark-text block mb-1">
                      Text Snippet:
                    </span>
                    <p className="text-[11px] text-brand-textMuted dark:text-dark-textMuted bg-brand-bg dark:bg-dark-bg p-3 rounded border border-brand-border dark:border-dark-border line-clamp-3 font-mono">
                      {parsedData.text_preview}
                    </p>
                  </div>
                )}
              </div>

              {/* Editable Skills Review Card */}
              <div className="p-6 bg-white dark:bg-dark-card rounded-xl border border-brand-border dark:border-dark-border shadow-subtle space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-2 border-b border-brand-border dark:border-dark-border">
                  <div>
                    <h3 className="text-sm font-semibold text-brand-text dark:text-dark-text">
                      Extracted Skills ({editableSkills.length})
                    </h3>
                    <p className="text-[11px] text-brand-textMuted dark:text-dark-textMuted">
                      Review, add, or remove skills before confirming them to your profile.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleConfirmSkills}
                    disabled={confirming || editableSkills.length === 0}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md shadow-subtle transition disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {confirming ? 'Saving to Database...' : 'Confirm & Save to Profile'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {editableSkills.map((s) => (
                    <SkillTag
                      key={s}
                      name={s}
                      onRemove={() => handleRemoveSkill(s)}
                    />
                  ))}
                </div>

                {/* Add Additional Skill */}
                <div className="flex gap-2 pt-2 max-w-sm">
                  <input
                    type="text"
                    value={newSkillText}
                    onChange={(e) => setNewSkillText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                    placeholder="Add missing skill (e.g. Scikit-Learn)..."
                    className="flex-1 px-3 py-1.5 text-xs rounded-md border border-brand-border dark:border-dark-border bg-white dark:bg-dark-bg text-brand-text dark:text-dark-text focus:outline-none focus:ring-1 focus:ring-brand-primary"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="px-3 py-1.5 text-xs font-medium border border-brand-border dark:border-dark-border rounded-md hover:bg-slate-50 dark:hover:bg-dark-bg flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};
