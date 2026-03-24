import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useResume } from '../context/ResumeContext';
import { FormBuilder } from '../components/FormBuilder/FormBuilder';
import { LivePreview } from '../components/LivePreview/LivePreview';
import { ArrowLeft } from 'lucide-react';
import '../App.css'; // Original styles

export default function Builder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { loadResumeById, resumeData, loading } = useResume();
  
  useEffect(() => {
    if (id) {
      loadResumeById(id);
    }
  }, [id, loadResumeById]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#64748b' }}>
        <h2>Loading your resume...</h2>
      </div>
    );
  }

  if (!resumeData) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#64748b' }}>
        <h2>Resume not found</h2>
        <button className="btn btn-primary" onClick={() => navigate('/dashboard')} style={{ marginTop: '1rem' }}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="builder-layout" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{ 
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
        padding: '1rem 2rem', background: 'white', borderBottom: '1px solid #e2e8f0' 
      }}>
         <button 
           onClick={() => navigate('/dashboard')} 
           style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 'bold', color: '#64748b' }}
         >
           <ArrowLeft size={18} /> Dashboard
         </button>
         <div style={{ color: '#10b981', fontSize: '0.875rem', fontWeight: 'bold' }}>
           • Auto-saving active
         </div>
      </header>
      <div className="app-container" style={{ flex: 1, overflow: 'hidden' }}>
        <div className="sidebar" style={{ height: '100%', overflowY: 'auto' }}>
          <FormBuilder />
        </div>
        <div className="preview-area" style={{ height: '100%', overflowY: 'auto' }}>
          <LivePreview />
        </div>
      </div>
    </div>
  );
}
