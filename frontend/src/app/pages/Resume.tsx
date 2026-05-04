import { useState } from 'react';
import { Download, FileText, Eye, Layout, Palette } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { ProfessionalTemplate, ModernTemplate, MinimalTemplate, CreativeTemplate } from '../components/ResumeTemplates';
import { CustomTemplateBuilder } from '../components/CustomTemplateBuilder';
import { CustomResumeTemplate } from '../components/CustomResumeTemplate';

type TemplateType = 'professional' | 'modern' | 'minimal' | 'creative' | 'custom';

export function Resume() {
  const { user, tasks, skills, certificates, achievements, socialLinks, projects, customTemplate, saveCustomTemplate } = useApp();
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType>('professional');
  const [showPreview, setShowPreview] = useState(false);
  const [showTemplateBuilder, setShowTemplateBuilder] = useState(false);

  const completedTasks = tasks.filter((t) => t.status === 'completed');

  const handleDownload = () => {
    const resumeElement = document.getElementById('resume-preview');
    if (!resumeElement) return;

    const resumeContent = generateResumeText();
    const blob = new Blob([resumeContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${user?.name.replace(/\s+/g, '_')}_Resume.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateResumeText = () => {
    const resumeSocialLinks = socialLinks.filter(link => link.includeInResume);
    const skillsList = skills.map((s) => s.name).join(', ');
    const experiences = completedTasks.map((t) => `• ${t.title}: ${t.outcome}`).join('\n');
    const completedProjects = projects.filter(p => p.status === 'completed' || p.githubUrl);
    const projectsSection = completedProjects.length > 0
      ? `\nPROJECTS PORTFOLIO\n${completedProjects.map(p =>
          `• ${p.title} [${p.level}] — ${p.description.substring(0, 100)}...\n  Tech: ${p.techStack.join(', ')}${p.githubUrl ? `\n  GitHub: ${p.githubUrl}` : ''}${p.liveUrl ? `\n  Demo: ${p.liveUrl}` : ''}`
        ).join('\n')}\n`
      : '';

    return `${user?.name || 'Your Name'}
${user?.headline || ''}
${user?.email || 'your.email@example.com'}
${user?.phone || ''}
${user?.location || ''}

${resumeSocialLinks.map(link => `${link.platform}: ${link.url}`).join('\n')}

${user?.bio ? `SUMMARY\n${user.bio}\n` : ''}

EDUCATION
${user?.branch || 'Branch'} - ${user?.year || 'Year'}

SKILLS
${skillsList}

TASKS & LEARNING
${experiences}
${projectsSection}
${certificates.length > 0 ? `CERTIFICATIONS\n${certificates.map(c => `• ${c.title} - ${c.issuer} (${new Date(c.date).toLocaleDateString()})`).join('\n')}\n` : ''}

${achievements.length > 0 ? `ACHIEVEMENTS\n${achievements.map(a => `• ${a.title}: ${a.description}`).join('\n')}\n` : ''}

---
Generated with Upnexis - Turn Learning Into Real-World Skills
`;
  };

  const handleSaveCustomTemplate = (template: any) => {
    saveCustomTemplate(template);
    setSelectedTemplate('custom');
    setShowTemplateBuilder(false);
  };

  const templates = [
    { id: 'professional', name: 'Professional', description: 'Classic ATS-friendly format', color: 'from-indigo-500 to-blue-600' },
    { id: 'modern', name: 'Modern', description: 'Colorful two-column layout', color: 'from-purple-500 to-pink-600' },
    { id: 'minimal', name: 'Minimal', description: 'Clean monospace design', color: 'from-gray-600 to-gray-800' },
    { id: 'creative', name: 'Creative', description: 'Sidebar with accent colors', color: 'from-violet-500 to-purple-700' },
    { id: 'custom', name: 'Custom', description: customTemplate ? customTemplate.name : 'Create your own template', color: 'from-pink-500 to-rose-600' },
  ];

  if (completedTasks.length === 0 && skills.length === 0 && certificates.length === 0) {
    return (
      <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8 animate-slideInFromLeft">
            <h1 className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-primary" />
              Resume Builder
            </h1>
            <p className="text-muted-foreground mt-2">Build your professional ATS-optimized resume</p>
          </div>

          <div className="animate-scaleIn">
            <EmptyState
              icon={<FileText className="w-24 h-24 animate-float" />}
              title="Start building your resume"
              description="Complete tasks, add skills, and earn certificates to build a professional resume automatically."
            />
          </div>
        </div>
      </div>
    );
  }

  const TemplateComponent = selectedTemplate === 'custom' && customTemplate
    ? () => (
        <CustomResumeTemplate
          user={user!}
          completedTasks={completedTasks}
          skills={skills}
          certificates={certificates}
          achievements={achievements}
          socialLinks={socialLinks}
          template={customTemplate}
        />
      )
    : {
        professional: ProfessionalTemplate,
        modern: ModernTemplate,
        minimal: MinimalTemplate,
        creative: CreativeTemplate,
      }[selectedTemplate as Exclude<TemplateType, 'custom'>];

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8 animate-slideInFromLeft">
          <div>
            <h1 className="flex items-center gap-3">
              <FileText className="w-8 h-8 text-primary" />
              Resume Builder
            </h1>
            <p className="text-muted-foreground mt-2">Choose a template and download your ATS-optimized resume</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => setShowTemplateBuilder(true)} variant="secondary">
              <Palette className="w-5 h-5 mr-2" />
              {customTemplate ? 'Edit' : 'Create'} Custom Template
            </Button>
            <Button onClick={() => setShowPreview(!showPreview)} variant="secondary">
              <Eye className="w-5 h-5 mr-2" />
              {showPreview ? 'Hide' : 'Show'} Preview
            </Button>
            <Button onClick={handleDownload} variant="gradient">
              <Download className="w-5 h-5 mr-2" />
              Download
            </Button>
          </div>
        </div>

        {/* Template Selection */}
        <Card gradient className="mb-8 animate-fadeIn">
          <h3 className="mb-6 flex items-center gap-2">
            <Layout className="w-5 h-5 text-primary" />
            Choose Template
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {templates.map((template) => (
              <button
                key={template.id}
                onClick={() => {
                  if (template.id === 'custom' && !customTemplate) {
                    setShowTemplateBuilder(true);
                  } else {
                    setSelectedTemplate(template.id as TemplateType);
                  }
                }}
                className={`p-5 rounded-xl border-2 transition-all duration-300 transform hover:scale-105 text-left ${
                  selectedTemplate === template.id
                    ? 'border-indigo-500 bg-gradient-to-br from-indigo-50 to-purple-50 shadow-lg'
                    : 'border-gray-200 bg-white hover:border-indigo-300'
                }`}
              >
                <div className={`w-12 h-12 bg-gradient-to-r ${template.color} rounded-lg mb-3 shadow-md flex items-center justify-center`}>
                  {template.id === 'custom' && <Palette className="w-6 h-6 text-white" />}
                </div>
                <h4 className="font-bold text-gray-900 mb-1">{template.name}</h4>
                <p className="text-sm text-gray-600">{template.description}</p>
                {selectedTemplate === template.id && (
                  <div className="mt-3">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 bg-indigo-100 px-2 py-1 rounded-full">
                      ✓ Selected
                    </span>
                  </div>
                )}
                {template.id === 'custom' && !customTemplate && (
                  <div className="mt-3">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-pink-600 bg-pink-100 px-2 py-1 rounded-full">
                      + Create New
                    </span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-fadeIn" style={{ animationDelay: '0.1s' }}>
          <Card gradient className="text-center">
            <p className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {completedTasks.length}
            </p>
            <p className="text-sm text-muted-foreground mt-1">Projects</p>
          </Card>
          <Card gradient className="text-center">
            <p className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {skills.length}
            </p>
            <p className="text-sm text-muted-foreground mt-1">Skills</p>
          </Card>
          <Card gradient className="text-center">
            <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
              {certificates.length}
            </p>
            <p className="text-sm text-muted-foreground mt-1">Certificates</p>
          </Card>
          <Card gradient className="text-center">
            <p className="text-3xl font-bold bg-gradient-to-r from-yellow-600 to-amber-600 bg-clip-text text-transparent">
              {socialLinks.filter(l => l.includeInResume).length}
            </p>
            <p className="text-sm text-muted-foreground mt-1">Social Links</p>
          </Card>
        </div>

        {/* Preview */}
        {showPreview && (
          <div className="animate-scaleIn">
            <Card className="p-0 overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-4">
                <h3 className="font-bold">Resume Preview - {templates.find(t => t.id === selectedTemplate)?.name}</h3>
                <p className="text-sm opacity-90">This is how your resume will look</p>
              </div>
              <div id="resume-preview" className="overflow-auto max-h-screen bg-gray-100 p-8">
                <div className="mx-auto" style={{ width: '210mm' }}>
                  <TemplateComponent
                    user={user!}
                    completedTasks={completedTasks}
                    skills={skills}
                    certificates={certificates}
                    achievements={achievements}
                    socialLinks={socialLinks}
                  />
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Tips */}
        <Card gradient className="mt-8 bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200 animate-fadeIn" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-start gap-4">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/30">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="mb-2 font-bold">ATS-Optimized Resume</h4>
              <ul className="text-sm text-muted-foreground space-y-1 leading-relaxed">
                <li>• All templates are designed to pass Applicant Tracking Systems (ATS)</li>
                <li>• Your social links marked "Include in Resume" are automatically added</li>
                <li>• Download as text file and convert to PDF for best results</li>
                <li>• Add more skills, projects, and certificates to enhance your resume</li>
                <li>• Create a custom template with your preferred fonts, colors, and layout</li>
              </ul>
            </div>
          </div>
        </Card>

        {showTemplateBuilder && (
          <CustomTemplateBuilder
            currentTemplate={customTemplate}
            onSave={handleSaveCustomTemplate}
            onClose={() => setShowTemplateBuilder(false)}
          />
        )}
      </div>
    </div>
  );
}
