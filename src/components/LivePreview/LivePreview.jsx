import React, { useRef, useState } from 'react';
import { useResume } from '../../context/ResumeContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import html2pdf from 'html2pdf.js';
import { 
  Download, Mail, Phone, MapPin, Linkedin, Github, Link as LinkIcon,
  User, CheckCircle, Building2, GraduationCap, FolderGit2, Award,
  Globe, Users, Heart, PenTool, Type, FileText, BookOpen, Layout, Palette
} from 'lucide-react';

// No longer using icons for sections as per user request

export function LivePreview() {
  const { resumeData } = useResume();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const resumeRef = useRef(null);
  const [showGate, setShowGate] = useState(false);

  const { settings = { template: 'professional', accentColor: '#2b2b2b', textSize: 'medium', layout: 'single', sidebarOrder: [] } } = resumeData;
  const layout = settings.layout || 'single';

// SectionIcon removed as icons are only for project links and header
  const sectionOrder = settings.sectionOrder || ['personal', 'education', 'skills', 'experience', 'projects', 'certifications'];

  const handleExportPDF = () => {
    if (!currentUser) {
      setShowGate(true);
      return;
    }
    const element = resumeRef.current;
    if (!element) return;
    const opt = {
      margin: 0,
      filename: `${resumeData.personalInfo.fullName.replace(/\s+/g, '_')}_Resume.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };
    html2pdf().set(opt).from(element).save();
  };

  const renderSection = (id) => {
    switch (id) {
      case 'personal':
        return resumeData.personalInfo?.summary ? (
          <section key="personal" className="resume-section">
            <h2 className="resume-section-title">Professional Summary</h2>
            <div className="resume-summary" style={{ whiteSpace: 'pre-wrap' }}>{resumeData.personalInfo.summary}</div>
          </section>
        ) : null;
      case 'experience':
        return (resumeData.experience || []).length > 0 ? (
          <section key="experience" className="resume-section">
            <h2 className="resume-section-title">Work Experience</h2>
            <div className="resume-experience-list">
              {(resumeData.experience || []).map((exp) => (
                <div key={exp.id} className="resume-experience-item">
                  <div className="experience-header">
                    <div>
                      <h3 className="experience-company">{exp.company}</h3>
                      <p className="experience-position">{exp.position}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p className="experience-date">{exp.startDate} - {exp.endDate}</p>
                      {exp.location && (
                        <p className="experience-location" style={{ fontSize: '0.9em', color: '#64748b', textAlign: 'right' }}>
                          {exp.location}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="experience-description whitespace-pre-line" style={{ whiteSpace: 'pre-wrap' }}>
                    {exp.description}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null;
      case 'education':
        return (resumeData.education || []).length > 0 ? (
          <section key="education" className="resume-section">
            <h2 className="resume-section-title">Education</h2>
            <div className="resume-education-list">
              {(resumeData.education || []).map((edu) => (
                <div key={edu.id} className="resume-education-item">
                  <div className="education-header">
                    <div>
                      <h3 className="education-institution">{edu.institution}</h3>
                      <p className="education-degree">{edu.degree}</p>
                    </div>
                    <p className="education-date">{edu.startDate} - {edu.endDate}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null;
      case 'projects':
        return (resumeData.projects || []).length > 0 ? (
          <section key="projects" className="resume-section">
            <h2 className="resume-section-title">Projects</h2>
            <div className="resume-projects-list">
              {(resumeData.projects || []).map((proj) => (
                <div key={proj.id} className="resume-project-item">
                  <h3 className="project-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {proj.title}
                    {proj.link && (
                      <a href={proj.link.startsWith('http') ? proj.link : `https://${proj.link}`} target="_blank" rel="noopener noreferrer" title="View Project">
                        <LinkIcon size={16} />
                      </a>
                    )}
                  </h3>
                  <p className="project-description">{proj.description}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null;
      case 'certifications':
        return (resumeData.certifications || []).length > 0 ? (
          <section key="certifications" className="resume-section">
            <h2 className="resume-section-title">Awards & Certifications</h2>
            <div className="resume-certifications-list">
              {(resumeData.certifications || []).map((cert) => (
                <div key={cert.id} className="resume-certification-item">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <h3 className="certification-title">{cert.title}</h3>
                    <p className="certification-date">{cert.date}</p>
                  </div>
                  <p className="certification-issuer">{cert.issuer}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null;
      case 'skills':
        return (resumeData.skills || []).length > 0 ? (
          <section key="skills" className="resume-section">
            <h2 className="resume-section-title">Skills</h2>
            <div className="resume-skills-list">
              {(resumeData.skills || []).map((skill, index) => (
                <div key={index} className="skill-item-visual">
                  <div className="skill-info">
                    <span className="skill-name" style={{ fontWeight: 600 }}>{skill.name}</span>
                    <span className="skill-level" style={{ opacity: 0.8 }}>{skill.level}</span>
                  </div>
                  <div className="skill-bar-bg">
                    <div 
                      className="skill-bar-fill" 
                      style={{ 
                        width: skill.level === 'professional' ? '100%' : skill.level === 'intermediate' ? '65%' : '35%' 
                      }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null;
      case 'languages':
        return (resumeData.languages || []).length > 0 ? (
          <section key="languages" className="resume-section">
            <h2 className="resume-section-title">Languages</h2>
            <div className="resume-skills-list">
              {(resumeData.languages || []).map((lang, index) => (
                <div key={index} className="skill-item-visual">
                  <div className="skill-info">
                    <span className="skill-name" style={{ fontWeight: 600 }}>{lang.name}</span>
                    <span className="skill-level" style={{ opacity: 0.8 }}>{lang.level}</span>
                  </div>
                  <div className="skill-bar-bg">
                    <div 
                      className="skill-bar-fill" 
                      style={{ 
                        width: lang.level === 'native' ? '100%' : lang.level === 'fluent' ? '85%' : lang.level === 'intermediate' ? '65%' : '35%' 
                      }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null;
      case 'references':
        return (resumeData.references || []).length > 0 ? (
          <section key="references" className="resume-section">
            <h2 className="resume-section-title">References</h2>
            <div className="resume-references-list">
              {(resumeData.references || []).map((ref) => (
                <div key={ref.id} className="resume-reference-item" style={{ marginBottom: '15px' }}>
                  <h3 style={{ fontSize: '1rem', margin: '0 0 5px 0' }}>{ref.name}</h3>
                  <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>{ref.position} at {ref.company}</p>
                  <p style={{ fontSize: '0.9rem', margin: '5px 0 0 0' }}>{ref.contact}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null;
      case 'interests':
        return (resumeData.interests || []).length > 0 ? (
          <section key="interests" className="resume-section">
            <h2 className="resume-section-title">Interests</h2>
            <p className="resume-interests-text" style={{ lineHeight: 1.6 }}>
              {(resumeData.interests || []).join(', ')}
            </p>
          </section>
        ) : null;
      case 'signature':
        return (settings.signature || settings.signatureImage) ? (
          <section key="signature" className="resume-section signature-section" style={{ marginTop: 'auto', textAlign: 'right', borderTop: 'none', minHeight: '100px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'flex-end' }}>
            {settings.signatureImage ? (
              <img src={settings.signatureImage} alt="Signature" style={{ maxHeight: '60px', maxWidth: '200px', marginBottom: '8px' }} />
            ) : (
              <p style={{ fontFamily: "'Dancing Script', cursive", fontSize: '1.8em', margin: '0 0 8px 0', color: '#2b2b2b' }}>{settings.signature}</p>
            )}
            <div style={{ width: '150px', borderTop: '1px solid #2b2b2b', marginBottom: '4px' }}></div>
            <p style={{ fontSize: '0.85em', color: '#64748b', margin: 0, textTransform: 'uppercase', letterSpacing: '1px' }}>Signature</p>
          </section>
        ) : null;
      default:
        if (id.startsWith('custom-')) {
          const sectionId = id.replace('custom-', '');
          const section = (resumeData.customSections || []).find(sec => sec.id === sectionId);
          if (section && section.items && section.items.length > 0) {
            return (
              <section key={id} className="resume-section">
                <h2 className="resume-section-title">{section.title}</h2>
                <div className="resume-experience-list">
                  {section.items.map(item => (
                    <div key={item.id} className="resume-experience-item">
                      <div className="experience-header">
                        <div>
                          <h3 className="experience-company">{item.title}</h3>
                          {item.subtitle && <p className="experience-position">{item.subtitle}</p>}
                        </div>
                        <p className="experience-date">{item.startDate} {item.startDate || item.endDate ? '-' : ''} {item.endDate}</p>
                      </div>
                      <div className="experience-description whitespace-pre-line" style={{ whiteSpace: 'pre-wrap' }}>
                        {item.description}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          }
        }
        return null;
    }
  };

  return (
    <div style={{ width: '100%', maxWidth: '900px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', paddingBottom: '3rem' }}>
      <button className="btn btn-primary" onClick={handleExportPDF} style={{ alignSelf: 'flex-end', zIndex: 10 }}>
        <Download size={18} /> Export PDF (A4)
      </button>

      {showGate && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="modal-content animate-fade-in" style={{ background: 'white', padding: '2rem', borderRadius: '12px', width: '90%', maxWidth: '400px', textAlign: 'center' }}>
            <h2>Authentication Required</h2>
            <p style={{ margin: '1rem 0', color: '#64748b' }}>You need to create an account or log in before you can export your resume.</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1.5rem' }}>
              <button className="btn btn-secondary" onClick={() => setShowGate(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => navigate('/signup')}>Sign Up</button>
            </div>
          </div>
        </div>
      )}
      
      <div  
        className={`resume-paper template-${settings.template} text-${settings.textSize || 'medium'}`} 
        ref={resumeRef}
        style={{ 
          '--accent-color': settings.accentColor,
          fontFamily: settings.fontFamily || "'Inter', sans-serif"
        }}
      >
        <div className="resume-page">
          <div className="resume-layout">
            <header className="resume-header">
              <h1 className="resume-name">{resumeData.personalInfo.fullName}</h1>
              <p className="resume-job-title" style={{ fontSize: '1.2em', color: '#64748b', fontWeight: 500 }}>{resumeData.personalInfo.jobTitle}</p>
              
              <div className="resume-contact">
                {resumeData.personalInfo.email && (
                  <div className="contact-item">
                    <Mail size={14} /> {resumeData.personalInfo.email}
                  </div>
                )}
                {resumeData.personalInfo.phone && (
                  <div className="contact-item">
                    <Phone size={14} /> {resumeData.personalInfo.phone}
                  </div>
                )}
                {resumeData.personalInfo.address && (
                  <div className="contact-item">
                    <MapPin size={14} /> {resumeData.personalInfo.address}
                  </div>
                )}
                {resumeData.personalInfo.linkedin && (
                  <div className="contact-item">
                    <a href={resumeData.personalInfo.linkedin.startsWith('http') ? resumeData.personalInfo.linkedin : `https://${resumeData.personalInfo.linkedin}`} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Linkedin size={14} /> LinkedIn
                    </a>
                  </div>
                )}
                {resumeData.personalInfo.github && (
                  <div className="contact-item">
                    <a href={resumeData.personalInfo.github.startsWith('http') ? resumeData.personalInfo.github : `https://${resumeData.personalInfo.github}`} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Github size={14} /> GitHub
                    </a>
                  </div>
                )}
              </div>
            </header>

            <div className={`resume-body ${layout === 'sidebar' ? 'resume-layout-sidebar' : ''}`}>
              {layout === 'sidebar' ? (
                <>
                  <div className="main-column">
                    {(settings.sectionOrder || []).map(id => renderSection(id))}
                  </div>
                  <aside className="sidebar-column">
                    {(settings.sidebarOrder || []).map(id => renderSection(id))}
                    {(!settings.sidebarOrder || settings.sidebarOrder.length === 0) && (
                      <p style={{ display: 'none' }}>Drag items here in the builder to fill the sidebar.</p>
                    )}
                  </aside>
                </>
              ) : (
                (settings.sectionOrder || []).map(id => renderSection(id))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
