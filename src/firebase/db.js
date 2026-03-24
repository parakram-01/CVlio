// Mock Database using LocalStorage for Development
// When Firebase Config is added, replace these functions with real Firestore calls

export const getUserResumes = async (userId) => {
  if (!userId) return [];
  const allResumes = JSON.parse(localStorage.getItem('resumeNow_DB') || '{}');
  return Object.values(allResumes)
    .filter(resume => resume.userId === userId)
    .sort((a,b) => b.updatedAt - a.updatedAt);
};

export const getResume = async (resumeId) => {
  const allResumes = JSON.parse(localStorage.getItem('resumeNow_DB') || '{}');
  return allResumes[resumeId] || null;
};

export const createResume = async (userId, data) => {
  const allResumes = JSON.parse(localStorage.getItem('resumeNow_DB') || '{}');
  const newResume = {
    ...data,
    id: data.id || Date.now().toString(),
    userId,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  allResumes[newResume.id] = newResume;
  localStorage.setItem('resumeNow_DB', JSON.stringify(allResumes));
  return newResume;
};

export const updateResume = async (resumeId, data) => {
  const allResumes = JSON.parse(localStorage.getItem('resumeNow_DB') || '{}');
  if (allResumes[resumeId]) {
    allResumes[resumeId] = {
      ...allResumes[resumeId],
      ...data,
      updatedAt: Date.now()
    };
    localStorage.setItem('resumeNow_DB', JSON.stringify(allResumes));
    return allResumes[resumeId];
  }
  return null;
};

export const deleteResume = async (resumeId) => {
  const allResumes = JSON.parse(localStorage.getItem('resumeNow_DB') || '{}');
  delete allResumes[resumeId];
  localStorage.setItem('resumeNow_DB', JSON.stringify(allResumes));
};
