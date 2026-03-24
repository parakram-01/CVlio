import React, { useState } from 'react';
import { useResume } from '../../context/ResumeContext';
import { 
  Building2, Plus, Trash2, User, BookOpen, Palette, Layout, GraduationCap, 
  FolderGit2, Award, CheckCircle, GripVertical, MapPin, Link as LinkIcon, 
  PenTool, FileText, Type, Globe, Users, Heart
} from 'lucide-react';
import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { ChevronDown, ChevronUp } from 'lucide-react';

const ICONS = { 
  User, GraduationCap, CheckCircle, Building2, FolderGit2, Award, 
  Globe, Users, Heart, PenTool, Type, FileText, BookOpen, Layout, Palette
};

function SortableSection({ id, title, icon: DefaultIcon, children, onDelete, isExpanded, onToggle, onIconChange, currentIconName }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1 : 0,
    position: 'relative'
  };

  const Icon = ICONS[currentIconName] || DefaultIcon;

  return (
    <div ref={setNodeRef} style={style} className="glass-panel form-section">
      <div className="section-header" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <h2 
            onClick={onToggle}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0, cursor: 'pointer', flex: 1 }}
          >
            <div 
              {...attributes} 
              {...listeners} 
              onClick={(e) => e.stopPropagation()}
              style={{ cursor: 'grab', display: 'flex', alignItems: 'center', color: '#94a3b8' }}
            >
              <GripVertical size={20} />
            </div>
            {title}
            <div style={{ marginLeft: 'auto', color: '#94a3b8' }}>
              {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </div>
          </h2>
          {onDelete && (
            <button 
              className="btn-icon btn-danger" 
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }} 
              title="Remove Section"
              style={{ marginLeft: '10px' }}
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
        
        {/* Icon picker removed as per user request to limit icon usage */}
      </div>
      {isExpanded && (
        <div className="animate-fade-in" style={{ marginTop: '1.5rem' }}>
          {children}
        </div>
      )}
    </div>
  );
}

export function FormBuilder() {
  const { 
    resumeData, updatePersonalInfo, updateExperience, addExperience, deleteExperience, 
    updateSettings, updateEducation, addEducation, deleteEducation, 
    updateProject, addProject, deleteProject, updateCertification, 
    addCertification, deleteCertification, updateSkills, 
    addCustomSection, updateCustomSection, deleteCustomSection, 
    addCustomSectionItem, updateCustomSectionItem, deleteCustomSectionItem,
    updateLanguages, addLanguage, deleteLanguage,
    updateReferences, addReference, deleteReference,
    updateInterests, updateSectionIcon
  } = useResume();
  const [activeTab, setActiveTab] = useState('content'); // 'content' | 'customize' | 'sections'
  const [expandedSectionId, setExpandedSectionId] = useState('personal');

  const { settings = { template: 'professional', accentColor: '#2b2b2b', textSize: 'medium', layout: 'single', sidebarOrder: [] } } = resumeData;
  const sectionOrder = settings.sectionOrder || ['personal', 'education', 'skills', 'experience', 'projects', 'certifications'];
  const sidebarOrder = settings.sidebarOrder || [];
  const layout = settings.layout || 'single';

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const findContainer = (id) => {
    if (sectionOrder.includes(id)) return 'main';
    if (sidebarOrder.includes(id)) return 'sidebar';
    return null;
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    if (!over) return;

    const activeContainer = findContainer(active.id);
    const overId = over.id;
    // 'main-container' and 'sidebar-container' are the IDs for the SortableContext areas
    const overContainer = findContainer(overId) || (overId === 'main-container' ? 'main' : overId === 'sidebar-container' ? 'sidebar' : null);

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return;
    }

    // Moving between containers
    if (activeContainer === 'main' && overContainer === 'sidebar') {
      const newMain = sectionOrder.filter(item => item !== active.id);
      const newSidebar = [...sidebarOrder, active.id];
      updateSettings({ sectionOrder: newMain, sidebarOrder: newSidebar });
    } else if (activeContainer === 'sidebar' && overContainer === 'main') {
      const newSidebar = sidebarOrder.filter(item => item !== active.id);
      const newMain = [...sectionOrder, active.id];
      updateSettings({ sectionOrder: newMain, sidebarOrder: newSidebar });
    }
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;

    if (active.id !== over.id) {
      const activeContainer = findContainer(active.id);
      const overContainer = findContainer(over.id);

      if (activeContainer === overContainer) {
        if (activeContainer === 'main') {
          const oldIndex = sectionOrder.indexOf(active.id);
          const newIndex = sectionOrder.indexOf(over.id);
          updateSettings({ sectionOrder: arrayMove(sectionOrder, oldIndex, newIndex) });
        } else if (activeContainer === 'sidebar') {
          const oldIndex = sidebarOrder.indexOf(active.id);
          const newIndex = sidebarOrder.indexOf(over.id);
          updateSettings({ sidebarOrder: arrayMove(sidebarOrder, oldIndex, newIndex) });
        }
      }
    }
  };

  const handleSignatureImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateSettings({ signatureImage: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const renderSection = (id) => {
    const isExpanded = expandedSectionId === id;
    const onToggle = () => setExpandedSectionId(isExpanded ? null : id);
    const currentIconName = settings.sectionIcons?.[id];
    const sectionIconChange = (iconName) => updateSectionIcon(id, iconName);

    switch (id) {
      case 'personal':
        return (
          <SortableSection key="personal" id="personal" title="Personal Information" icon={User} isExpanded={isExpanded} onToggle={onToggle} onIconChange={sectionIconChange} currentIconName={currentIconName}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input 
                className="form-input" 
                type="text" 
                value={resumeData.personalInfo?.fullName || ''}
                onChange={(e) => updatePersonalInfo({ fullName: e.target.value })}
                placeholder="e.g. Jane Doe"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Job Title</label>
              <input 
                className="form-input" 
                type="text" 
                value={resumeData.personalInfo?.jobTitle || ''}
                onChange={(e) => updatePersonalInfo({ jobTitle: e.target.value })}
                placeholder="e.g. Frontend Developer"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input 
                className="form-input" 
                type="email" 
                value={resumeData.personalInfo?.email || ''}
                onChange={(e) => updatePersonalInfo({ email: e.target.value })}
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Phone</label>
                <input 
                  className="form-input" 
                  type="text" 
                  value={resumeData.personalInfo?.phone || ''}
                  onChange={(e) => updatePersonalInfo({ phone: e.target.value })}
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Address</label>
                <input 
                  className="form-input" 
                  type="text" 
                  value={resumeData.personalInfo?.address || ''}
                  onChange={(e) => updatePersonalInfo({ address: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">LinkedIn (Optional)</label>
              <input 
                className="form-input" 
                type="text" 
                value={resumeData.personalInfo?.linkedin || ''}
                onChange={(e) => updatePersonalInfo({ linkedin: e.target.value })}
                placeholder="linkedin.com/in/janedoe"
              />
            </div>
            <div className="form-group">
              <label className="form-label">GitHub (Optional)</label>
              <input 
                className="form-input" 
                type="text" 
                value={resumeData.personalInfo?.github || ''}
                onChange={(e) => updatePersonalInfo({ github: e.target.value })}
                placeholder="github.com/janedoe"
              />
            </div>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label className="form-label" style={{ margin: 0 }}>Professional Summary</label>
                <button 
                  className="btn btn-secondary" 
                  style={{ fontSize: '0.75rem', padding: '4px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}
                  onClick={() => alert('AI Summary Generator coming soon! This will use your experience to craft a perfect summary.')}
                >
                  <PenTool size={12} /> Generate with AI
                </button>
              </div>
              <textarea 
                className="form-input" 
                value={resumeData.personalInfo?.summary || ''}
                onChange={(e) => updatePersonalInfo({ summary: e.target.value })}
                placeholder="A brief summary of your professional background..."
                style={{ minHeight: '80px' }}
              />
            </div>
          </SortableSection>
        );
      case 'experience':
        return (
          <SortableSection key="experience" id="experience" title="Work Experience" icon={Building2} isExpanded={isExpanded} onToggle={onToggle} onIconChange={sectionIconChange} currentIconName={currentIconName}>
            {(resumeData.experience || []).map((exp, index) => (
              <div key={exp.id} style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: index !== (resumeData.experience || []).length - 1 ? '1px solid var(--surface-border)' : 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1rem', margin: 0 }}>Experience {index + 1}</h3>
                  <button className="btn-icon btn-danger" onClick={() => deleteExperience(exp.id)} title="Remove">
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input 
                    className="form-input" 
                    type="text" 
                    value={exp.company}
                    onChange={(e) => updateExperience(exp.id, { company: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Position</label>
                  <input 
                    className="form-input" 
                    type="text" 
                    value={exp.position}
                    onChange={(e) => updateExperience(exp.id, { position: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Start Date</label>
                    <input 
                      className="form-input" 
                      type="text" 
                      value={exp.startDate}
                      onChange={(e) => updateExperience(exp.id, { startDate: e.target.value })}
                      placeholder="MM/YYYY"
                    />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">End Date</label>
                    <input 
                      className="form-input" 
                      type="text" 
                      value={exp.endDate}
                      onChange={(e) => updateExperience(exp.id, { endDate: e.target.value })}
                      placeholder="MM/YYYY or Present"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <div style={{ position: 'relative' }}>
                    <MapPin size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input 
                      className="form-input" 
                      type="text" 
                      value={exp.location || ''}
                      onChange={(e) => updateExperience(exp.id, { location: e.target.value })}
                      placeholder="e.g. New York, USA"
                      style={{ paddingLeft: '35px' }}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <label className="form-label" style={{ margin: 0 }}>Description (bullet points)</label>
                    <button 
                      className="btn btn-secondary" 
                      style={{ fontSize: '0.75rem', padding: '4px 8px', display: 'flex', alignItems: 'center', gap: '4px' }}
                      onClick={() => alert('AI Description Enhancer coming soon! We will polish your bullet points for maximum impact.')}
                    >
                      <PenTool size={12} /> Enhance with AI
                    </button>
                  </div>
                  <textarea 
                    className="form-input" 
                    style={{ minHeight: '120px' }}
                    value={exp.description}
                    onChange={(e) => updateExperience(exp.id, { description: e.target.value })}
                    placeholder="• Describe your achievements..."
                  />
                </div>
              </div>
            ))}
            <button className="btn btn-secondary" onClick={addExperience} style={{ width: '100%' }}>
              <Plus size={16} /> Add Experience
            </button>
          </SortableSection>
        );
      case 'education':
        return (
          <SortableSection key="education" id="education" title="Education" icon={GraduationCap} isExpanded={isExpanded} onToggle={onToggle} onIconChange={sectionIconChange} currentIconName={currentIconName}>
            {(resumeData.education || []).map((edu, index) => (
              <div key={edu.id} style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: index !== (resumeData.education || []).length - 1 ? '1px solid var(--surface-border)' : 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1rem', margin: 0 }}>Education {index + 1}</h3>
                  <button className="btn-icon btn-danger" onClick={() => deleteEducation(edu.id)} title="Remove">
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="form-group">
                  <label className="form-label">Institution</label>
                  <input className="form-input" type="text" value={edu.institution} onChange={(e) => updateEducation(edu.id, { institution: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Degree</label>
                  <input className="form-input" type="text" value={edu.degree} onChange={(e) => updateEducation(edu.id, { degree: e.target.value })} />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Start Date</label>
                    <input className="form-input" type="text" value={edu.startDate} onChange={(e) => updateEducation(edu.id, { startDate: e.target.value })} />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">End Date</label>
                    <input className="form-input" type="text" value={edu.endDate} onChange={(e) => updateEducation(edu.id, { endDate: e.target.value })} />
                  </div>
                </div>
              </div>
            ))}
            <button className="btn btn-secondary" onClick={addEducation} style={{ width: '100%' }}>
              <Plus size={16} /> Add Education
            </button>
          </SortableSection>
        );
      case 'projects':
        return (
          <SortableSection key="projects" id="projects" title="Projects" icon={FolderGit2} isExpanded={isExpanded} onToggle={onToggle} onIconChange={sectionIconChange} currentIconName={currentIconName}>
            {(resumeData.projects || []).map((proj, index) => (
              <div key={proj.id} style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: index !== (resumeData.projects || []).length - 1 ? '1px solid var(--surface-border)' : 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1rem', margin: 0 }}>Project {index + 1}</h3>
                  <button className="btn-icon btn-danger" onClick={() => deleteProject(proj.id)} title="Remove">
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="form-group">
                  <label className="form-label">Project Title</label>
                  <input className="form-input" type="text" value={proj.title} onChange={(e) => updateProject(proj.id, { title: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Link</label>
                  <div style={{ position: 'relative' }}>
                    <LinkIcon size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: proj.link ? '#0066cc' : '#94a3b8' }} />
                    <input 
                      className="form-input" 
                      type="text" 
                      value={proj.link} 
                      onChange={(e) => updateProject(proj.id, { link: e.target.value })} 
                      placeholder="https://..."
                      style={{ paddingLeft: '35px' }}
                    />
                  </div>
                </div>
                <div className="form-group">
                   <label className="form-label">Description</label>
                   <textarea className="form-input" style={{ minHeight: '80px' }} value={proj.description} onChange={(e) => updateProject(proj.id, { description: e.target.value })} />
                </div>
              </div>
            ))}
            <button className="btn btn-secondary" onClick={addProject} style={{ width: '100%' }}>
              <Plus size={16} /> Add Project
            </button>
          </SortableSection>
        );
      case 'certifications':
        return (
          <SortableSection key="certifications" id="certifications" title="Awards & Certifications" icon={Award} isExpanded={isExpanded} onToggle={onToggle} onIconChange={sectionIconChange} currentIconName={currentIconName}>
            {(resumeData.certifications || []).map((cert, index) => (
              <div key={cert.id} style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: index !== (resumeData.certifications || []).length - 1 ? '1px solid var(--surface-border)' : 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '1rem', margin: 0 }}>Award/Cert {index + 1}</h3>
                  <button className="btn-icon btn-danger" onClick={() => deleteCertification(cert.id)} title="Remove">
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="form-group">
                  <label className="form-label">Title</label>
                  <input className="form-input" type="text" value={cert.title} onChange={(e) => updateCertification(cert.id, { title: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Issuer</label>
                  <input className="form-input" type="text" value={cert.issuer} onChange={(e) => updateCertification(cert.id, { issuer: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input className="form-input" type="text" value={cert.date} onChange={(e) => updateCertification(cert.id, { date: e.target.value })} />
                </div>
              </div>
            ))}
            <button className="btn btn-secondary" onClick={addCertification} style={{ width: '100%' }}>
              <Plus size={16} /> Add Award/Certification
            </button>
          </SortableSection>
        );
      case 'skills':
        return (
          <SortableSection key="skills" id="skills" title="Skills" icon={CheckCircle} isExpanded={isExpanded} onToggle={onToggle} onIconChange={sectionIconChange} currentIconName={currentIconName}>
            <div className="form-group">
              <label className="form-label">Skills</label>
              {(resumeData.skills || []).map((skill, index) => (
                <div key={index} style={{ marginBottom: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <input 
                      className="form-input" 
                      type="text" 
                      value={skill.name || ''} 
                      onChange={(e) => {
                        const newSkills = [...resumeData.skills];
                        newSkills[index].name = e.target.value;
                        updateSkills(newSkills);
                      }}
                      placeholder="e.g. React"
                      style={{ flex: 1 }}
                    />
                    <button className="btn-icon btn-danger" onClick={() => {
                      const newSkills = resumeData.skills.filter((_, i) => i !== index);
                      updateSkills(newSkills);
                    }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    {['basic', 'intermediate', 'professional'].map((level) => (
                      <label key={level} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.875rem', cursor: 'pointer' }}>
                        <input 
                          type="radio" 
                          name={`skill-${index}`} 
                          value={level}
                          checked={skill.level === level}
                          onChange={() => {
                            const newSkills = [...resumeData.skills];
                            newSkills[index].level = level;
                            updateSkills(newSkills);
                          }}
                        />
                        {level.charAt(0).toUpperCase() + level.slice(1)}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <button className="btn btn-secondary" onClick={() => updateSkills([...(resumeData.skills || []), { name: '', level: 'intermediate' }])} style={{ width: '100%' }}>
                <Plus size={16} /> Add Skill
              </button>
            </div>
          </SortableSection>
        );
      case 'languages':
        return (
          <SortableSection key="languages" id="languages" title="Languages" icon={Globe} isExpanded={isExpanded} onToggle={onToggle} onIconChange={sectionIconChange} currentIconName={currentIconName}>
            {(resumeData.languages || []).map((lang) => (
              <div key={lang.id} style={{ marginBottom: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <input 
                    className="form-input" 
                    type="text" 
                    value={lang.name || ''} 
                    onChange={(e) => {
                      const newLangs = resumeData.languages.map(l => l.id === lang.id ? { ...l, name: e.target.value } : l);
                      updateLanguages(newLangs);
                    }}
                    placeholder="e.g. English"
                    style={{ flex: 1 }}
                  />
                  <button className="btn-icon btn-danger" onClick={() => deleteLanguage(lang.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  {['basic', 'intermediate', 'fluent', 'native'].map((level) => (
                    <label key={level} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.875rem', cursor: 'pointer' }}>
                      <input 
                        type="radio" 
                        name={`lang-${lang.id}`} 
                        value={level}
                        checked={lang.level === level}
                        onChange={() => {
                          const newLangs = resumeData.languages.map(l => l.id === lang.id ? { ...l, level } : l);
                          updateLanguages(newLangs);
                        }}
                      />
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </label>
                  ))}
                </div>
              </div>
            ))}
            <button className="btn btn-secondary" onClick={addLanguage} style={{ width: '100%' }}>
              <Plus size={16} /> Add Language
            </button>
          </SortableSection>
        );
      case 'references':
        return (
          <SortableSection key="references" id="references" title="References" icon={Users} isExpanded={isExpanded} onToggle={onToggle} onIconChange={sectionIconChange} currentIconName={currentIconName}>
            {(resumeData.references || []).map((ref) => (
              <div key={ref.id} style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <h3 style={{ fontSize: '0.9rem', margin: 0 }}>Reference</h3>
                  <button className="btn-icon btn-danger" onClick={() => deleteReference(ref.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input className="form-input" value={ref.name} onChange={(e) => updateReferences(resumeData.references.map(r => r.id === ref.id ? { ...r, name: e.target.value } : r))} />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Position</label>
                    <input className="form-input" value={ref.position} onChange={(e) => updateReferences(resumeData.references.map(r => r.id === ref.id ? { ...r, position: e.target.value } : r))} />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label">Company</label>
                    <input className="form-input" value={ref.company} onChange={(e) => updateReferences(resumeData.references.map(r => r.id === ref.id ? { ...r, company: e.target.value } : r))} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Info (email/phone)</label>
                  <input className="form-input" value={ref.contact} onChange={(e) => updateReferences(resumeData.references.map(r => r.id === ref.id ? { ...r, contact: e.target.value } : r))} />
                </div>
              </div>
            ))}
            <button className="btn btn-secondary" onClick={addReference} style={{ width: '100%' }}>
              <Plus size={16} /> Add Reference
            </button>
          </SortableSection>
        );
      case 'interests':
        return (
          <SortableSection key="interests" id="interests" title="Interests" icon={Heart} isExpanded={isExpanded} onToggle={onToggle} onIconChange={sectionIconChange} currentIconName={currentIconName}>
            <div className="form-group">
              <label className="form-label">List your interests (comma separated)</label>
              <textarea 
                className="form-input" 
                value={(resumeData.interests || []).join(', ')}
                onChange={(e) => updateInterests(e.target.value.split(',').map(s => s.trim()))}
                placeholder="e.g. Photography, Travelling, Open Source"
              />
            </div>
          </SortableSection>
        );
      case 'signature':
        return (
          <SortableSection key="signature" id="signature" title="Signature" icon={PenTool} isExpanded={isExpanded} onToggle={onToggle} onIconChange={sectionIconChange} currentIconName={currentIconName}>
             <div className="form-group">
              <label className="form-label">Full Name for Signature (Text Fallback)</label>
              <input 
                className="form-input" 
                type="text" 
                value={resumeData.settings?.signature || ''}
                onChange={(e) => updateSettings({ signature: e.target.value })}
                placeholder="e.g. Jane Doe"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Upload Signature Image</label>
              <input 
                className="form-input" 
                type="file" 
                accept="image/*"
                onChange={handleSignatureImageChange}
              />
              {settings.signatureImage && (
                <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                  <img src={settings.signatureImage} alt="Signature Preview" style={{ maxHeight: '60px', border: '1px solid #e2e8f0', borderRadius: '4px' }} />
                  <button 
                    className="btn btn-danger btn-sm" 
                    onClick={() => updateSettings({ signatureImage: null })}
                    style={{ display: 'block', margin: '0.5rem auto' }}
                  >
                    Remove Image
                  </button>
                </div>
              )}
            </div>
          </SortableSection>
        );
      default:
        // Check if it's a custom section
        if (id.startsWith('custom-')) {
          const sectionId = id.replace('custom-', '');
          const section = (resumeData.customSections || []).find(sec => sec.id === sectionId);
          if (section) {
            return (
              <SortableSection 
                key={id} 
                id={id} 
                title={section.title} 
                icon={Type}
                isExpanded={isExpanded}
                onToggle={onToggle}
                onDelete={() => {
                  deleteCustomSection(sectionId);
                }}
              >
                <div className="form-group">
                  <label className="form-label">Section Title</label>
                  <input 
                    className="form-input" 
                    type="text" 
                    value={section.title} 
                    onChange={(e) => updateCustomSection(sectionId, { title: e.target.value })} 
                  />
                </div>
                {(section.items || []).map((item, index) => (
                  <div key={item.id} style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: index !== section.items.length - 1 ? '1px solid var(--surface-border)' : 'none' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                      <h3 style={{ fontSize: '1rem', margin: 0 }}>Item {index + 1}</h3>
                      <button className="btn-icon btn-danger" onClick={() => deleteCustomSectionItem(sectionId, item.id)} title="Remove">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Title</label>
                      <input className="form-input" type="text" value={item.title} onChange={(e) => updateCustomSectionItem(sectionId, item.id, { title: e.target.value })} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Subtitle</label>
                      <input className="form-input" type="text" value={item.subtitle} onChange={(e) => updateCustomSectionItem(sectionId, item.id, { subtitle: e.target.value })} />
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <div className="form-group" style={{ flex: 1 }}>
                        <label className="form-label">Start Date</label>
                        <input className="form-input" type="text" value={item.startDate} onChange={(e) => updateCustomSectionItem(sectionId, item.id, { startDate: e.target.value })} />
                      </div>
                      <div className="form-group" style={{ flex: 1 }}>
                        <label className="form-label">End Date</label>
                        <input className="form-input" type="text" value={item.endDate} onChange={(e) => updateCustomSectionItem(sectionId, item.id, { endDate: e.target.value })} />
                      </div>
                    </div>
                    <div className="form-group">
                       <label className="form-label">Description</label>
                       <textarea className="form-input" style={{ minHeight: '80px' }} value={item.description} onChange={(e) => updateCustomSectionItem(sectionId, item.id, { description: e.target.value })} />
                    </div>
                  </div>
                ))}
                <button className="btn btn-secondary" onClick={() => addCustomSectionItem(sectionId)} style={{ width: '100%' }}>
                  <Plus size={16} /> Add Item
                </button>
              </SortableSection>
            );
          }
        }
        return null;
    }
  };

  return (
    <div className="form-builder animate-fade-in">
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          onClick={() => setActiveTab('content')}
          style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', border: 'none', background: activeTab === 'content' ? '#0066cc' : '#f1f5f9', color: activeTab === 'content' ? 'white' : '#64748b', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
        >
          <BookOpen size={16} style={{ marginRight: '8px' }}/> Content
        </button>
        <button 
          onClick={() => setActiveTab('customize')}
          style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', border: 'none', background: activeTab === 'customize' ? '#0066cc' : '#f1f5f9', color: activeTab === 'customize' ? 'white' : '#64748b', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
        >
          <Palette size={16} style={{ marginRight: '8px' }}/> Customize
        </button>
        <button 
          onClick={() => setActiveTab('sections')}
          style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', border: 'none', background: activeTab === 'sections' ? '#0066cc' : '#f1f5f9', color: activeTab === 'sections' ? 'white' : '#64748b', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
        >
          <Plus size={16} style={{ marginRight: '8px' }}/> Sections
        </button>
      </div>

      {activeTab === 'customize' && (
        <div className="glass-panel form-section">
          <div className="section-header">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Layout size={20} /> Template & Design
            </h2>
          </div>
          <div className="form-group">
            <label className="form-label">Template Style</label>
            <select 
              className="form-input"
              value={settings.template}
              onChange={(e) => updateSettings({ ...settings, template: e.target.value })}
            >
              <optgroup label="Standard Templates">
                <option value="professional">Professional Modern</option>
                <option value="simple">Minimalist (Standard)</option>
                <option value="executive">Executive Corporate</option>
              </optgroup>
              <optgroup label="ATS-Friendly Templates (Recommended)">
                <option value="ats-1">ATS-1: Modern Classic (Serif)</option>
                <option value="ats-2">ATS-2: Clean Professional (Sans)</option>
                <option value="ats-3">ATS-3: Modern Minimalist</option>
                <option value="ats-4">ATS-4: Executive Serif (Small Caps)</option>
                <option value="ats-5">ATS-5: High-Density Compact</option>
                <option value="ats-6">ATS-6: Bold Left-Aligned</option>
                <option value="ats-7">ATS-7: Traditional Bordered</option>
                <option value="ats-8">ATS-8: Academic Standard</option>
                <option value="ats-9">ATS-9: Corporate Blue</option>
                <option value="ats-10">ATS-10: Dark Header Grayscale</option>
                <option value="ats-11">ATS-11: Minimalist Thin</option>
                <option value="ats-12">ATS-12: Double-Rule Header</option>
                <option value="ats-13">ATS-13: Left-Aligned Bold Name</option>
                <option value="ats-14">ATS-14: Professional Slate</option>
                <option value="ats-15">ATS-15: Elegant Italic Header</option>
                <option value="ats-16">ATS-16: Tech-Focused (Roboto)</option>
                <option value="ats-17">ATS-17: Simple Underlined</option>
                <option value="ats-18: Multi-Level Header">ATS-18: Justified Header</option>
                <option value="ats-19">ATS-19: Ultra-Compact</option>
                <option value="ats-20">ATS-20: Left-Border Accents</option>
                <option value="ats-21">ATS-21: Classic Narrow (Right Header)</option>
                <option value="ats-22">ATS-22: Balanced Serif Line</option>
              </optgroup>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Header Contact Order</label>
            <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '8px' }}>Drag sections below to reorder header contacts (Placeholder for Phase 4)</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {['email', 'phone', 'address', 'linkedin', 'github'].map(key => (
                <div key={key} style={{ padding: '4px 10px', background: '#f1f5f9', borderRadius: '4px', fontSize: '0.85rem', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <GripVertical size={12} color="#94a3b8" />
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </div>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Font Style</label>
            <select 
              className="form-input" 
              value={settings.fontFamily || "'Inter', sans-serif"} 
              onChange={e => updateSettings({ fontFamily: e.target.value })}
              style={{ fontFamily: settings.fontFamily || "'Inter', sans-serif" }}
            >
              <option value="'Arial', sans-serif" style={{ fontFamily: "Arial, sans-serif" }}>Arial</option>
              <option value="'Calibri', sans-serif" style={{ fontFamily: "Calibri, sans-serif" }}>Calibri</option>
              <option value="'Times New Roman', serif" style={{ fontFamily: "'Times New Roman', serif" }}>Times New Roman</option>
              <option value="'Helvetica', sans-serif" style={{ fontFamily: "Helvetica, sans-serif" }}>Helvetica</option>
              <option value="'Georgia', serif" style={{ fontFamily: "Georgia, serif" }}>Georgia</option>
              <option value="'Roboto', sans-serif" style={{ fontFamily: "'Roboto', sans-serif" }}>Roboto</option>
              <option value="'Open Sans', sans-serif" style={{ fontFamily: "'Open Sans', sans-serif" }}>Open Sans</option>
              <option value="'Lato', sans-serif" style={{ fontFamily: "'Lato', sans-serif" }}>Lato</option>
              <option value="'Montserrat', sans-serif" style={{ fontFamily: "'Montserrat', sans-serif" }}>Montserrat</option>
              <option value="'Poppins', sans-serif" style={{ fontFamily: "'Poppins', sans-serif" }}>Poppins</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Accent Color</label>
            <div style={{ display: 'flex', gap: '10px' }}>
               <input 
                 type="color" 
                 value={settings.accentColor}
                 onChange={e => updateSettings({ accentColor: e.target.value })}
                 style={{ width: '50px', height: '40px', padding: 0, border: 'none', borderRadius: '4px', cursor: 'pointer' }}
               />
               <input 
                 className="form-input" 
                 type="text" 
                 value={settings.accentColor}
                 onChange={e => updateSettings({ accentColor: e.target.value })}
                 style={{ flex: 1, fontFamily: 'monospace' }}
               />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Layout</label>
            <select 
              className="form-input" 
              value={settings.layout || 'single'} 
              onChange={e => updateSettings({ layout: e.target.value })}
            >
              <option value="single">Single Column</option>
              <option value="sidebar">Two Columns (Main + Sidebar)</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Text Size</label>
            <select 
              className="form-input" 
              value={settings.textSize || 'medium'} 
              onChange={e => updateSettings({ textSize: e.target.value })}
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>
        </div>
      )}

      {activeTab === 'sections' && (
        <div className="glass-panel form-section">
          <div className="section-header">
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Plus size={20} /> Add More Sections
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {['languages', 'references', 'interests', 'signature'].map(id => {
              const inOrder = sectionOrder.includes(id) || sidebarOrder.includes(id);
              return (
                <button 
                  key={id}
                  className="btn btn-secondary" 
                  onClick={() => {
                    if (!inOrder) {
                      updateSettings({ sectionOrder: [...sectionOrder, id] });
                    }
                  }}
                  disabled={inOrder}
                >
                  {id === 'languages' && <Globe size={16} />}
                  {id === 'references' && <Users size={16} />}
                  {id === 'interests' && <Heart size={16} />}
                  {id === 'signature' && <PenTool size={16} />}
                  <span style={{ marginLeft: '8px' }}>{id.charAt(0).toUpperCase() + id.slice(1)}</span>
                </button>
              );
            })}
            <button 
              className="btn btn-secondary" 
              onClick={() => addCustomSection()}
              style={{ gridColumn: 'span 2' }}
            >
              <Plus size={16} /> Custom Section
            </button>
          </div>
        </div>
      )}

      {activeTab === 'content' && (
        <DndContext 
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div style={{ display: 'grid', gridTemplateColumns: layout === 'sidebar' ? '1fr 1fr' : '1fr', gap: '1.5rem', alignItems: 'flex-start' }}>
            <div id="main-container">
              {layout === 'sidebar' && <h3 style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Main Column</h3>}
              <SortableContext items={sectionOrder} strategy={verticalListSortingStrategy}>
                {sectionOrder.map(id => renderSection(id))}
              </SortableContext>
            </div>
            {layout === 'sidebar' && (
              <div id="sidebar-container" style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', border: '2px dashed #e2e8f0', minHeight: '150px' }}>
                <h3 style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Sidebar Sections</h3>
                <SortableContext items={sidebarOrder} strategy={verticalListSortingStrategy}>
                  {sidebarOrder.map(id => renderSection(id))}
                </SortableContext>
                {sidebarOrder.length === 0 && (
                  <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.8rem', marginTop: '1rem' }}>Drag sections here to move them to the sidebar</p>
                )}
              </div>
            )}
          </div>
        </DndContext>
      )}
    </div>
  );
}
