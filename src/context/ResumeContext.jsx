import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getResume, updateResume } from '../firebase/db';

const ResumeContext = createContext();

const initialState = {
  personalInfo: {
    fullName: '',
    jobTitle: '',
    email: '',
    phone: '',
    address: '',
    linkedin: '',
    github: '',
    summary: ''
  },
  experience: [],
  education: [],
  skills: [], // Array of { name, level }
  projects: [],
  certifications: [],
  customSections: [], // Array of { id, title, items: [...] }
  settings: {
    template: 'professional',
    accentColor: '#2b2b2b',
    fontFamily: "'Inter', sans-serif",
    sectionOrder: ['personal', 'education', 'skills', 'experience', 'projects', 'certifications'],
    sidebarOrder: [], // Sections assigned to the sidebar
    layout: 'single', // 'single' | 'sidebar'
    signature: '', // Text signature
    signatureImage: null, // Data URL for image signature
    textSize: 'medium', // small, medium, large
    sectionIcons: {
      personal: 'User',
      education: 'GraduationCap',
      skills: 'CheckCircle',
      experience: 'Building2',
      projects: 'FolderGit2',
      certifications: 'Award',
      signature: 'PenTool',
      languages: 'Globe',
      references: 'Users',
      interests: 'Heart'
    },
    headerOrder: ['email', 'phone', 'address', 'linkedin', 'github']
  }
};

export function ResumeProvider({ children }) {
  const [resumeData, setResumeData] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [currentId, setCurrentId] = useState(null);

  const loadResumeById = useCallback(async (id) => {
    setLoading(true);
    setCurrentId(id);
    const data = await getResume(id);
    if (data) {
      // Robust merge with default state
      const mergedData = {
        ...initialState,
        ...data,
        personalInfo: { ...initialState.personalInfo, ...(data.personalInfo || {}) },
        experience: data.experience || [],
        education: data.education || [],
        skills: data.skills || [],
        projects: data.projects || [],
        certifications: data.certifications || [],
        languages: data.languages || [],
        references: data.references || [],
        interests: data.interests || [],
        customSections: data.customSections || [],
        settings: {
          ...initialState.settings,
          ...(data.settings || {}),
          sectionOrder: data.settings?.sectionOrder || initialState.settings.sectionOrder,
          sidebarOrder: data.settings?.sidebarOrder || initialState.settings.sidebarOrder,
          layout: data.settings?.layout || initialState.settings.layout,
          sectionIcons: { ...initialState.settings.sectionIcons, ...(data.settings?.sectionIcons || {}) },
          headerOrder: data.settings?.headerOrder || initialState.settings.headerOrder
        }
      };
      setResumeData(mergedData);
    }
    setLoading(false);
  }, []);

  // Auto-save effect
  useEffect(() => {
    if (currentId && resumeData) {
      const handler = setTimeout(() => {
        updateResume(currentId, resumeData);
      }, 1000);
      return () => clearTimeout(handler);
    }
  }, [resumeData, currentId]);

  const updatePersonalInfo = (info) => {
    setResumeData(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, ...info }
    }));
  };

  const updateExperience = (id, data) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.map(exp => exp.id === id ? { ...exp, ...data } : exp)
    }));
  };

  const addExperience = () => {
    const newId = Date.now().toString();
    setResumeData(prev => ({
      ...prev,
      experience: [...prev.experience, { id: newId, company: '', position: '', location: '', startDate: '', endDate: '', description: '' }]
    }));
  };

  const deleteExperience = (id) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.filter(exp => exp.id !== id)
    }));
  };

  const updateEducation = (id, data) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.map(edu => edu.id === id ? { ...edu, ...data } : edu)
    }));
  };

  const addEducation = () => {
    const newId = Date.now().toString();
    setResumeData(prev => ({
      ...prev,
      education: [...prev.education, { id: newId, institution: '', degree: '', startDate: '', endDate: '' }]
    }));
  };

  const deleteEducation = (id) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.filter(edu => edu.id !== id)
    }));
  };

  const updateSkills = (skills) => {
    setResumeData(prev => ({ ...prev, skills }));
  };

  const updateProject = (id, data) => {
    setResumeData(prev => ({
      ...prev,
      projects: prev.projects.map(proj => proj.id === id ? { ...proj, ...data } : proj)
    }));
  };

  const addProject = () => {
    const newId = Date.now().toString();
    setResumeData(prev => ({
      ...prev,
      projects: [...prev.projects, { id: newId, title: '', link: '', description: '' }]
    }));
  };

  const deleteProject = (id) => {
    setResumeData(prev => ({
      ...prev,
      projects: prev.projects.filter(proj => proj.id !== id)
    }));
  };

  const updateCertification = (id, data) => {
    setResumeData(prev => ({
      ...prev,
      certifications: prev.certifications.map(cert => cert.id === id ? { ...cert, ...data } : cert)
    }));
  };

  const addCertification = () => {
    const newId = Date.now().toString();
    setResumeData(prev => ({
      ...prev,
      certifications: [...prev.certifications, { id: newId, title: '', issuer: '', date: '' }]
    }));
  };

  const deleteCertification = (id) => {
    setResumeData(prev => ({
      ...prev,
      certifications: prev.certifications.filter(cert => cert.id !== id)
    }));
  };

  const updateSettings = (newSettings) => {
    setResumeData(prev => ({
      ...prev,
      settings: { ...prev.settings, ...newSettings }
    }));
  };

  // Custom Sections
  const addCustomSection = (title) => {
    const newSection = {
      id: `custom-${Date.now()}`,
      title: title || 'New Section',
      items: []
    };
    setResumeData(prev => ({
      ...prev,
      customSections: [...prev.customSections, newSection],
      settings: {
        ...prev.settings,
        sectionOrder: [...prev.settings.sectionOrder, newSection.id]
      }
    }));
  };

  const updateCustomSection = (id, data) => {
    setResumeData(prev => ({
      ...prev,
      customSections: prev.customSections.map(sec => 
        sec.id === id ? { ...sec, ...data } : sec
      )
    }));
  };

  const deleteCustomSection = (id) => {
    setResumeData(prev => ({
      ...prev,
      customSections: prev.customSections.filter(sec => sec.id !== id),
      settings: {
        ...prev.settings,
        sectionOrder: prev.settings.sectionOrder.filter(sid => sid !== id)
      }
    }));
  };

  const addCustomSectionItem = (sectionId) => {
    const newItem = {
      id: Date.now().toString(),
      title: '',
      subtitle: '',
      startDate: '',
      endDate: '',
      description: ''
    };
    setResumeData(prev => ({
      ...prev,
      customSections: prev.customSections.map(sec => 
        sec.id === sectionId ? { ...sec, items: [...sec.items, newItem] } : sec
      )
    }));
  };

  const updateCustomSectionItem = (sectionId, itemId, itemData) => {
    setResumeData(prev => ({
      ...prev,
      customSections: prev.customSections.map(sec => 
        sec.id === sectionId ? {
          ...sec,
          items: sec.items.map(item => item.id === itemId ? { ...item, ...itemData } : item)
        } : sec
      )
    }));
  };

  const deleteCustomSectionItem = (sectionId, itemId) => {
    setResumeData(prev => ({
      ...prev,
      customSections: prev.customSections.map(sec => 
        sec.id === sectionId ? {
          ...sec,
          items: sec.items.filter(item => item.id !== itemId)
        } : sec
      )
    }));
  };

  const updateLanguages = (languages) => setResumeData(prev => ({ ...prev, languages }));
  const addLanguage = () => setResumeData(prev => ({ 
    ...prev, 
    languages: [...(prev.languages || []), { id: Date.now().toString(), name: '', level: 'intermediate' }] 
  }));
  const deleteLanguage = (id) => setResumeData(prev => ({ 
    ...prev, 
    languages: prev.languages.filter(l => l.id !== id) 
  }));

  const updateReferences = (references) => setResumeData(prev => ({ ...prev, references }));
  const addReference = () => setResumeData(prev => ({ 
    ...prev, 
    references: [...(prev.references || []), { id: Date.now().toString(), name: '', position: '', company: '', contact: '' }] 
  }));
  const deleteReference = (id) => setResumeData(prev => ({ 
    ...prev, 
    references: prev.references.filter(r => r.id !== id) 
  }));

  const updateInterests = (interests) => setResumeData(prev => ({ ...prev, interests }));

  const updateSectionIcon = (sectionId, iconName) => setResumeData(prev => ({
    ...prev,
    settings: {
      ...prev.settings,
      sectionIcons: {
        ...(prev.settings?.sectionIcons || {}),
        [sectionId]: iconName
      }
    }
  }));

  const value = {
    resumeData,
    loading,
    currentId,
    loadResumeById,
    updatePersonalInfo,
    updateExperience,
    addExperience,
    deleteExperience,
    updateEducation,
    addEducation,
    deleteEducation,
    updateSkills,
    updateProject,
    addProject,
    deleteProject,
    updateCertification,
    addCertification,
    deleteCertification,
    updateSettings,
    addCustomSection,
    updateCustomSection,
    deleteCustomSection,
    addCustomSectionItem,
    updateCustomSectionItem,
    deleteCustomSectionItem,
    updateLanguages,
    addLanguage,
    deleteLanguage,
    updateReferences,
    addReference,
    deleteReference,
    updateInterests,
    updateSectionIcon,
  };

  return (
    <ResumeContext.Provider value={value}>
      {children}
    </ResumeContext.Provider>
  );
}

export function useResume() {
  const context = useContext(ResumeContext);
  if (!context) {
    throw new Error('useResume must be used within a ResumeProvider');
  }
  return context;
}
