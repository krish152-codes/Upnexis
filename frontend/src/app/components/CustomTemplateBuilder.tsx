import { useState } from 'react';
import { Save, X, Eye, Palette } from 'lucide-react';
import { CustomTemplateSettings } from '../context/AppContext';
import { Button } from './Button';
import { Input } from './Input';
import { Select } from './Select';
import { Card } from './Card';

interface CustomTemplateBuilderProps {
  currentTemplate: CustomTemplateSettings | null;
  onSave: (template: CustomTemplateSettings) => void;
  onClose: () => void;
}

const AVAILABLE_SECTIONS = [
  { id: 'summary', label: 'Professional Summary' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'social', label: 'Social Links' },
];

const FONT_FAMILIES = [
  { value: 'Inter', label: 'Inter (Modern Sans)' },
  { value: 'Arial', label: 'Arial (Classic Sans)' },
  { value: 'Georgia', label: 'Georgia (Classic Serif)' },
  { value: 'Times New Roman', label: 'Times New Roman (Traditional Serif)' },
  { value: 'Roboto', label: 'Roboto (Google Sans)' },
  { value: 'Helvetica', label: 'Helvetica (Swiss Sans)' },
];

export function CustomTemplateBuilder({ currentTemplate, onSave, onClose }: CustomTemplateBuilderProps) {
  const [formData, setFormData] = useState<CustomTemplateSettings>(
    currentTemplate || {
      id: Date.now().toString(),
      name: 'My Custom Template',
      fontFamily: 'Inter',
      fontSize: {
        heading: 24,
        body: 11,
      },
      colors: {
        primary: '#4F46E5',
        secondary: '#6366F1',
        text: '#1F2937',
      },
      sections: ['summary', 'skills', 'projects', 'certificates'],
      layout: 'single-column',
    }
  );

  const [showPreview, setShowPreview] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const toggleSection = (sectionId: string) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.includes(sectionId)
        ? prev.sections.filter((s) => s !== sectionId)
        : [...prev.sections, sectionId],
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn overflow-y-auto">
      <Card className="max-w-4xl w-full my-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="flex items-center gap-2">
            <Palette className="w-6 h-6 text-primary" />
            Custom Template Builder
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <Input
                label="Template Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., My Professional Template"
                required
              />
            </div>

            <Select
              label="Font Family"
              value={formData.fontFamily}
              onChange={(e) => setFormData({ ...formData, fontFamily: e.target.value })}
              options={FONT_FAMILIES}
            />

            <Select
              label="Layout"
              value={formData.layout}
              onChange={(e) => setFormData({ ...formData, layout: e.target.value as any })}
              options={[
                { value: 'single-column', label: 'Single Column' },
                { value: 'two-column', label: 'Two Column' },
              ]}
            />

            <div>
              <label className="block mb-2 text-foreground font-medium">
                Heading Font Size (px)
              </label>
              <input
                type="range"
                min="16"
                max="32"
                value={formData.fontSize.heading}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    fontSize: { ...formData.fontSize, heading: parseInt(e.target.value) },
                  })
                }
                className="w-full"
              />
              <p className="text-sm text-muted-foreground mt-1">{formData.fontSize.heading}px</p>
            </div>

            <div>
              <label className="block mb-2 text-foreground font-medium">
                Body Font Size (px)
              </label>
              <input
                type="range"
                min="9"
                max="14"
                value={formData.fontSize.body}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    fontSize: { ...formData.fontSize, body: parseInt(e.target.value) },
                  })
                }
                className="w-full"
              />
              <p className="text-sm text-muted-foreground mt-1">{formData.fontSize.body}px</p>
            </div>

            <div>
              <label className="block mb-2 text-foreground font-medium">Primary Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={formData.colors.primary}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      colors: { ...formData.colors, primary: e.target.value },
                    })
                  }
                  className="w-16 h-10 rounded border-2 border-border cursor-pointer"
                />
                <Input
                  value={formData.colors.primary}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      colors: { ...formData.colors, primary: e.target.value },
                    })
                  }
                  className="flex-1"
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 text-foreground font-medium">Secondary Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={formData.colors.secondary}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      colors: { ...formData.colors, secondary: e.target.value },
                    })
                  }
                  className="w-16 h-10 rounded border-2 border-border cursor-pointer"
                />
                <Input
                  value={formData.colors.secondary}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      colors: { ...formData.colors, secondary: e.target.value },
                    })
                  }
                  className="flex-1"
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 text-foreground font-medium">Text Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={formData.colors.text}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      colors: { ...formData.colors, text: e.target.value },
                    })
                  }
                  className="w-16 h-10 rounded border-2 border-border cursor-pointer"
                />
                <Input
                  value={formData.colors.text}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      colors: { ...formData.colors, text: e.target.value },
                    })
                  }
                  className="flex-1"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block mb-3 text-foreground font-medium">
              Resume Sections
            </label>
            <div className="grid grid-cols-2 gap-3">
              {AVAILABLE_SECTIONS.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  className={`p-3 rounded-lg border-2 transition-all text-left ${
                    formData.sections.includes(section.id)
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 bg-white hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                        formData.sections.includes(section.id)
                          ? 'border-indigo-500 bg-indigo-500'
                          : 'border-gray-300'
                      }`}
                    >
                      {formData.sections.includes(section.id) && (
                        <div className="w-2 h-2 bg-white rounded-sm"></div>
                      )}
                    </div>
                    <span className="text-sm font-medium">{section.label}</span>
                  </div>
                </button>
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {formData.sections.length} sections selected
            </p>
          </div>

          {showPreview && (
            <Card className="p-6 bg-gradient-to-br from-gray-50 to-indigo-50/20">
              <h3 className="mb-4">Preview</h3>
              <div
                className="bg-white p-8 rounded-lg border-2 border-gray-200 max-h-96 overflow-y-auto"
                style={{
                  fontFamily: formData.fontFamily,
                  color: formData.colors.text,
                }}
              >
                <h1
                  style={{
                    fontSize: `${formData.fontSize.heading}px`,
                    color: formData.colors.primary,
                    marginBottom: '8px',
                  }}
                >
                  Your Name
                </h1>
                <p style={{ fontSize: `${formData.fontSize.body}px`, marginBottom: '16px' }}>
                  yourname@example.com | +1 234 567 890
                </p>

                {formData.sections.includes('summary') && (
                  <div style={{ marginBottom: '16px' }}>
                    <h2
                      style={{
                        fontSize: `${formData.fontSize.body + 2}px`,
                        color: formData.colors.secondary,
                        marginBottom: '8px',
                      }}
                    >
                      Professional Summary
                    </h2>
                    <p style={{ fontSize: `${formData.fontSize.body}px` }}>
                      Sample professional summary text goes here...
                    </p>
                  </div>
                )}

                {formData.sections.includes('skills') && (
                  <div style={{ marginBottom: '16px' }}>
                    <h2
                      style={{
                        fontSize: `${formData.fontSize.body + 2}px`,
                        color: formData.colors.secondary,
                        marginBottom: '8px',
                      }}
                    >
                      Skills
                    </h2>
                    <p style={{ fontSize: `${formData.fontSize.body}px` }}>
                      Sample skills list here...
                    </p>
                  </div>
                )}
              </div>
            </Card>
          )}

          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <Button type="submit" variant="gradient" className="flex-1">
              <Save className="w-4 h-4 mr-2" />
              Save Template
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowPreview(!showPreview)}
            >
              <Eye className="w-4 h-4 mr-2" />
              {showPreview ? 'Hide' : 'Show'} Preview
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
