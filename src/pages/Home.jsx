import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FileText, Palette, Briefcase, Filter, X } from 'lucide-react';
import './Home.css';
import { createResume } from '../firebase/db';

export default function Home() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [showModal, setShowModal] = useState(false);
  const [filterColor, setFilterColor] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterField, setFilterField] = useState('all');

  useEffect(() => {
    const hasVisited = localStorage.getItem('cvlio_visited');
    if (!hasVisited) {
      setShowModal(true);
      localStorage.setItem('cvlio_visited', 'true');
    }
  }, []);

  const startResume = async (templateId) => {
    const mockUser = currentUser ? currentUser.uid : 'anonymous_' + Date.now();
    
    const initialData = {
      title: 'Untitled Resume',
      settings: {
        template: templateId,
        accentColor: filterColor !== 'all' ? filterColor : '#2b2b2b',
        fontFamily: "'Inter', sans-serif"
      },
      personalInfo: { fullName: '', jobTitle: '', email: '', phone: '', address: '', linkedin: '', github: '', summary: '' },
      experience: [], education: [], skills: [], projects: [], certifications: []
    };
    
    const newResume = await createResume(mockUser, initialData);
    navigate(`/builder/${newResume.id}`);
  };

  const colors = [
    { name: 'Navy Blue', hex: '#1E3A8A' },
    { name: 'Blue', hex: '#3B82F6' },
    { name: 'Indigo', hex: '#6366F1' },
    { name: 'Dark Navy', hex: '#0F172A' },
    { name: 'Dark Gray', hex: '#111827' },
    { name: 'Light Gray', hex: '#F3F4F6' },
    { name: 'White', hex: '#FFFFFF' },
    { name: 'Cyan', hex: '#06B6D4' },
    { name: 'Teal', hex: '#14B8A6' },
    { name: 'Green', hex: '#22C55E' },
    { name: 'Black', hex: '#000000' }
  ];

  const templates = [
    { id: 'professional', name: 'Professional', type: 'without-photo', field: 'Management' },
    { id: 'modern', name: 'Modern Creative', type: 'with-photo', field: 'IT' },
    { id: 'executive', name: 'Executive', type: 'without-photo', field: 'Management' },
    { id: 'simple', name: 'Simple Minimal', type: 'without-photo', field: 'IT' },
    { id: 'entry', name: 'Entry Level', type: 'without-photo', field: 'General' },
  ];

  return (
    <div className="home-container animate-fade-in">
      {/* Header */}
      <nav className="home-nav">
        <div className="nav-brand">
          <FileText size={24} color="#0066cc" />
          <span>CVlio</span>
        </div>
        <div className="nav-actions">
          {currentUser ? (
            <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>Dashboard</button>
          ) : (
            <>
              <button className="btn btn-secondary" onClick={() => navigate('/login')}>Login</button>
              <button className="btn btn-primary" onClick={() => navigate('/signup')}>Sign Up</button>
            </>
          )}
        </div>
      </nav>

      {/* Hero & Filters */}
      <main className="home-main">
        <section className="hero-section">
          <h1>Build Your ATS-Friendly Resume</h1>
          <p>Create a professional resume in minutes without login. Sign up only when you're ready to export.</p>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>Help me choose</button>
        </section>

        <section className="filters-section">
          <div className="filter-group">
            <Palette size={18} />
            <select value={filterColor} onChange={e => setFilterColor(e.target.value)} className="filter-select">
              <option value="all">Any Color</option>
              {colors.map(c => <option key={c.hex} value={c.hex}>{c.name}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <Filter size={18} />
            <select value={filterType} onChange={e => setFilterType(e.target.value)} className="filter-select">
              <option value="all">Any Format</option>
              <option value="with-photo">With Photo</option>
              <option value="without-photo">Without Photo</option>
            </select>
          </div>
          <div className="filter-group">
            <Briefcase size={18} />
            <select value={filterField} onChange={e => setFilterField(e.target.value)} className="filter-select">
              <option value="all">Any Field</option>
              <option value="IT">IT & Tech</option>
              <option value="Management">Management</option>
              <option value="General">General</option>
            </select>
          </div>
        </section>

        {/* Templates Grid */}
        <section className="templates-grid">
          {templates
            .filter(t => filterType === 'all' || t.type === filterType)
            .filter(t => filterField === 'all' || t.field === filterField)
            .map(t => (
            <div key={t.id} className="template-card" onClick={() => startResume(t.id)}>
              <div className="template-preview" style={{ borderTop: `6px solid ${filterColor === 'all' ? '#2b2b2b' : filterColor}` }}>
                 <p>{t.name}</p>
                 <span className="badge">{t.field}</span>
              </div>
              <div className="template-info">
                 <h3>{t.name} Template</h3>
                 <p>Ideal for {t.field} • {t.type.replace('-', ' ')}</p>
              </div>
            </div>
          ))}
        </section>
      </main>

      {/* Modal / Questionnaire */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
             <div className="modal-header">
               <h2>Let's build your perfect resume</h2>
               <button className="btn-icon" onClick={() => setShowModal(false)}><X size={20}/></button>
             </div>
             <div className="modal-body">
               <div className="form-group">
                 <label className="form-label">1. Choose a primary color highlighting</label>
                 <div style={{ display: 'flex', gap: '10px' }}>
                   {colors.map(c => (
                     <button key={c.hex} title={c.name} onClick={() => setFilterColor(c.hex)} style={{ width: '40px', height: '40px', borderRadius: '50%', background: c.hex, border: filterColor === c.hex ? '3px solid #0066cc' : '2px solid transparent', cursor: 'pointer' }} />
                   ))}
                 </div>
               </div>
               <div className="form-group">
                 <label className="form-label">2. Resume Format</label>
                 <select className="form-input" value={filterType} onChange={e => setFilterType(e.target.value)}>
                   <option value="all">I'm not sure yet</option>
                   <option value="without-photo">Standard Professional (No Photo)</option>
                   <option value="with-photo">Creative (With Photo)</option>
                 </select>
               </div>
               <div className="form-group">
                 <label className="form-label">3. What field are you in?</label>
                 <select className="form-input" value={filterField} onChange={e => setFilterField(e.target.value)}>
                   <option value="all">General</option>
                   <option value="IT">IT / Engineering / Tech</option>
                   <option value="Management">Business / Management</option>
                 </select>
               </div>
             </div>
             <div className="modal-footer">
               <button className="btn btn-primary" onClick={() => setShowModal(false)} style={{ width: '100%' }}>Show Templates</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
