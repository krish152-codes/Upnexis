import { useState } from 'react';
import { Zap, Plus, Edit, Trash2, Search, FileText, Upload, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { EmptyState } from '../components/EmptyState';
import { Toast } from '../components/Toast';
import { TECHNOLOGY_CATEGORIES, CORE_SKILLS, getAllTechnologies } from '../utils/technologies';

export function Skills() {
  const { skills, domains, addSkill, updateSkill, deleteSkill, addSkillDocument, deleteSkillDocument } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [selectedTechnologies, setSelectedTechnologies] = useState<string[]>([]);
  const [techSearch, setTechSearch] = useState('');
  const [uploadingSkillId, setUploadingSkillId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    domain: domains.length > 0 ? domains[0].name : '',
    proficiency: 'beginner' as 'beginner' | 'intermediate' | 'advanced' | 'expert',
    technologies: [] as string[],
  });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (domains.length === 0) {
      showToast('Please add at least one domain first!', 'error');
      return;
    }

    const skillData = {
      ...formData,
      technologies: selectedTechnologies,
    };

    if (editingId) {
      updateSkill(editingId, skillData);
      showToast('Skill updated successfully!');
      setEditingId(null);
    } else {
      addSkill(skillData);
      showToast('Skill added successfully!');
    }

    setFormData({
      name: '',
      domain: domains.length > 0 ? domains[0].name : '',
      proficiency: 'beginner',
      technologies: [],
    });
    setSelectedTechnologies([]);
    setShowForm(false);
  };

  const handleEdit = (skill: any) => {
    setFormData({
      name: skill.name,
      domain: skill.domain,
      proficiency: skill.proficiency,
      technologies: skill.technologies,
    });
    setSelectedTechnologies(skill.technologies);
    setEditingId(skill.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this skill?')) {
      deleteSkill(id);
      showToast('Skill deleted successfully!');
    }
  };

  const toggleTechnology = (tech: string) => {
    setSelectedTechnologies((prev) =>
      prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech]
    );
  };

  const handleFileUpload = (skillId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const document = {
      name: file.name,
      type: file.type,
      size: file.size,
      uploadedAt: new Date(),
      url: URL.createObjectURL(file),
    };

    addSkillDocument(skillId, document);
    showToast('Document uploaded successfully!');
    event.target.value = '';
  };

  const handleDeleteDocument = (skillId: string, documentId: string) => {
    if (confirm('Are you sure you want to delete this document?')) {
      deleteSkillDocument(skillId, documentId);
      showToast('Document deleted successfully!');
    }
  };

  const filteredSkills = skills.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const allTechnologies = getAllTechnologies();
  const filteredTechnologies = allTechnologies.filter((t) =>
    t.toLowerCase().includes(techSearch.toLowerCase())
  );

  const proficiencyColors = {
    beginner: 'from-gray-100 to-gray-200 text-gray-700',
    intermediate: 'from-blue-100 to-indigo-200 text-indigo-700',
    advanced: 'from-purple-100 to-pink-200 text-purple-700',
    expert: 'from-yellow-100 to-amber-200 text-amber-700',
  };

  if (domains.length === 0) {
    return (
      <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 animate-slideInFromLeft">
            <h1 className="flex items-center gap-3">
              <Zap className="w-8 h-8 text-primary" />
              Skills
            </h1>
            <p className="text-muted-foreground mt-2">Manage your skills and technologies</p>
          </div>

          <Card gradient className="text-center py-12">
            <Zap className="w-16 h-16 text-primary mx-auto mb-4 opacity-50" />
            <h3 className="mb-2">Add Domains First</h3>
            <p className="text-muted-foreground mb-6">
              You need to add at least one domain before you can add skills.
            </p>
            <Button variant="gradient" onClick={() => window.location.href = '/domains'}>
              Go to Domains
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8 animate-slideInFromLeft">
          <div>
            <h1 className="flex items-center gap-3">
              <Zap className="w-8 h-8 text-primary" />
              Skills & Technologies
            </h1>
            <p className="text-muted-foreground mt-2">Track your expertise and tools</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)} variant="gradient">
            <Plus className="w-5 h-5 mr-2" />
            {showForm ? 'Cancel' : 'Add Skill'}
          </Button>
        </div>

        {showForm && (
          <Card gradient className="mb-8 animate-scaleIn">
            <h3 className="mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              {editingId ? 'Edit Skill' : 'Add New Skill'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                label="Skill Name"
                placeholder="e.g., Problem Solving, Data Analysis"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />

              <Select
                label="Domain"
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                options={domains.map((d) => ({ value: d.name, label: d.name }))}
              />

              <Select
                label="Proficiency Level"
                value={formData.proficiency}
                onChange={(e) => setFormData({ ...formData, proficiency: e.target.value as any })}
                options={[
                  { value: 'beginner', label: 'Beginner' },
                  { value: 'intermediate', label: 'Intermediate' },
                  { value: 'advanced', label: 'Advanced' },
                  { value: 'expert', label: 'Expert' },
                ]}
              />

              <div>
                <label className="block mb-2 text-foreground font-medium">
                  Technologies (Optional)
                </label>
                <Input
                  placeholder="Search technologies..."
                  value={techSearch}
                  onChange={(e) => setTechSearch(e.target.value)}
                  className="mb-3"
                />
                <div className="max-h-48 overflow-y-auto border-2 border-border rounded-xl p-4 bg-secondary">
                  <div className="flex flex-wrap gap-2">
                    {filteredTechnologies.slice(0, 30).map((tech) => (
                      <button
                        key={tech}
                        type="button"
                        onClick={() => toggleTechnology(tech)}
                        className={`px-3 py-1.5 rounded-full text-xs border-2 transition-all ${
                          selectedTechnologies.includes(tech)
                            ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-indigo-600'
                            : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-300'
                        }`}
                      >
                        {tech}
                      </button>
                    ))}
                  </div>
                </div>
                {selectedTechnologies.length > 0 && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {selectedTechnologies.length} selected
                  </p>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="gradient">
                  {editingId ? 'Update Skill' : 'Add Skill'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setFormData({
                      name: '',
                      domain: domains.length > 0 ? domains[0].name : '',
                      proficiency: 'beginner',
                      technologies: [],
                    });
                    setSelectedTechnologies([]);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {skills.length === 0 && !showForm ? (
          <EmptyState
            icon={<Zap className="w-24 h-24 animate-float" />}
            title="No skills added yet"
            description="Start building your skill profile by adding your expertise and technologies."
            actionLabel="Add Your First Skill"
            onAction={() => setShowForm(true)}
          />
        ) : skills.length > 0 ? (
          <>
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search skills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredSkills.map((skill, index) => (
                <Card key={skill.id} gradient hover className="animate-fadeIn" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h4 className="mb-2">{skill.name}</h4>
                      <p className="text-xs text-muted-foreground mb-3">{skill.domain}</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${proficiencyColors[skill.proficiency]}`}>
                        {skill.proficiency.charAt(0).toUpperCase() + skill.proficiency.slice(1)}
                      </span>
                    </div>
                  </div>

                  {skill.technologies.length > 0 && (
                    <div className="mb-4 p-3 bg-gradient-to-br from-white to-indigo-50/30 rounded-lg border border-indigo-100">
                      <p className="text-xs text-muted-foreground mb-2">Technologies:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {skill.technologies.slice(0, 5).map((tech) => (
                          <span key={tech} className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full border border-indigo-200">
                            {tech}
                          </span>
                        ))}
                        {skill.technologies.length > 5 && (
                          <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-full">
                            +{skill.technologies.length - 5} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="mb-4 p-3 bg-gradient-to-br from-white to-purple-50/30 rounded-lg border border-purple-100">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        Documents
                      </p>
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => handleFileUpload(skill.id, e)}
                          accept=".pdf,.doc,.docx,.txt"
                        />
                        <span className="text-xs px-2 py-1 bg-purple-500 text-white rounded-full hover:bg-purple-600 transition-colors flex items-center gap-1">
                          <Upload className="w-3 h-3" />
                          Upload
                        </span>
                      </label>
                    </div>
                    {skill.documents && skill.documents.length > 0 ? (
                      <div className="space-y-1.5">
                        {skill.documents.map((doc) => (
                          <div key={doc.id} className="flex items-center justify-between p-2 bg-white rounded border border-purple-200">
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-gray-700 truncate">{doc.name}</p>
                              <p className="text-[10px] text-gray-500">
                                {(doc.size / 1024).toFixed(1)} KB
                              </p>
                            </div>
                            <button
                              onClick={() => handleDeleteDocument(skill.id, doc.id)}
                              className="ml-2 p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[10px] text-gray-500 text-center py-2">No documents uploaded</p>
                    )}
                  </div>

                  <div className="flex gap-2 pt-4 border-t border-indigo-100">
                    <Button variant="ghost" className="flex-1" onClick={() => handleEdit(skill)}>
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDelete(skill.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
