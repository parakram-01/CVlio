import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Plus, FileText, LogOut, Copy, Trash2, Edit } from 'lucide-react';
import { getUserResumes, createResume, deleteResume } from '../firebase/db';
import './Dashboard.css';

export default function Dashboard() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      loadResumes();
    }
  }, [currentUser]);

  const loadResumes = async () => {
    setLoading(true);
    const data = await getUserResumes(currentUser.uid);
    setResumes(data);
    setLoading(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initialResumeData = {
    title: 'Untitled Resume',
    settings: {
      template: 'professional',
      accentColor: '#2b2b2b',
      fontFamily: "'Inter', sans-serif"
    },
    personalInfo: {
      fullName: 'New User',
      jobTitle: '',
      email: currentUser?.email || '',
      phone: '',
      address: '',
      linkedin: '',
      summary: ''
    },
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: []
  };

  const handleCreateNew = async () => {
    const newResume = await createResume(currentUser.uid, initialResumeData);
    navigate(`/builder/${newResume.id}`);
  };

  const handleDuplicate = async (resume) => {
    const duplicateData = { ...resume, title: `${resume.title} (Copy)`, id: undefined };
    await createResume(currentUser.uid, duplicateData);
    loadResumes();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this resume?')) {
      await deleteResume(id);
      loadResumes();
    }
  };

  return (
    <div className="dashboard-container">
      <nav className="dashboard-nav">
        <div className="nav-brand">
          <FileText size={24} color="#0066cc" />
          <span>CVlio</span>
        </div>
        <div className="nav-user">
          <span className="user-email">{currentUser?.email}</span>
          <button onClick={handleLogout} className="btn-logout">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </nav>

      <main className="dashboard-content">
        <div className="dashboard-header">
          <h1>My Resumes</h1>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button onClick={handleCreateNew} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Edit size={20} /> Improve my resume
            </button>
            <button onClick={handleCreateNew} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={20} /> Create New
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">Loading resumes...</div>
        ) : resumes.length === 0 ? (
          <div className="resumes-grid">
            <div className="empty-state">
              <div className="empty-icon">
                <FileText size={48} color="#cbd5e1" />
              </div>
              <h3>No resumes found</h3>
              <p>Create your first professional resume to get started</p>
              <button onClick={handleCreateNew} className="btn-secondary">
                Create Resume
              </button>
            </div>
          </div>
        ) : (
          <div className="resumes-grid list">
            {resumes.map(resume => (
              <div key={resume.id} className="resume-card">
                <div className="resume-card-preview">
                  <FileText size={48} color="#94a3b8" />
                </div>
                <div className="resume-card-info">
                  <h3>{resume.title || 'Untitled Resume'}</h3>
                  <p>Last updated: {new Date(resume.updatedAt).toLocaleDateString()}</p>
                </div>
                <div className="resume-card-actions">
                  <button onClick={() => navigate(`/builder/${resume.id}`)} className="action-btn edit" title="Edit">
                    <Edit size={18} />
                  </button>
                  <button onClick={() => handleDuplicate(resume)} className="action-btn duplicate" title="Duplicate">
                    <Copy size={18} />
                  </button>
                  <button onClick={() => handleDelete(resume.id)} className="action-btn delete" title="Delete">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
