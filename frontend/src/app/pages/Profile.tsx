import { useState } from 'react';
import { User as UserIcon, Save, Edit, Sparkles, Plus, Trash2, Link as LinkIcon, Github, Linkedin, Twitter, Instagram, Globe, ExternalLink } from 'lucide-react';
import { useApp, SocialLink } from '../context/AppContext';
import { Card } from '../components/Card';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { Button } from '../components/Button';
import { Toast } from '../components/Toast';
import { FIELDS_OF_STUDY, YEARS } from '../utils/fields';

export function Profile() {
  const { user, updateUser, socialLinks, addSocialLink, updateSocialLink, deleteSocialLink } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [showSocialForm, setShowSocialForm] = useState(false);
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    location: user?.location || '',
    branch: user?.branch || '',
    year: user?.year || '',
    bio: user?.bio || '',
    headline: user?.headline || '',
  });

  const [socialFormData, setSocialFormData] = useState({
    platform: 'github' as SocialLink['platform'],
    url: '',
    includeInResume: true,
  });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser(formData);
    setIsEditing(false);
    showToast('Profile updated successfully!');
  };

  const handleSocialSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingSocialId) {
      updateSocialLink(editingSocialId, socialFormData);
      showToast('Social link updated!');
      setEditingSocialId(null);
    } else {
      addSocialLink(socialFormData);
      showToast('Social link added!');
    }

    setSocialFormData({ platform: 'github', url: '', includeInResume: true });
    setShowSocialForm(false);
  };

  const handleEditSocial = (link: SocialLink) => {
    setSocialFormData({
      platform: link.platform,
      url: link.url,
      includeInResume: link.includeInResume,
    });
    setEditingSocialId(link.id);
    setShowSocialForm(true);
  };

  const handleDeleteSocial = (id: string) => {
    if (confirm('Are you sure you want to delete this link?')) {
      deleteSocialLink(id);
      showToast('Social link deleted!');
    }
  };

  const toggleIncludeInResume = (id: string, currentValue: boolean) => {
    updateSocialLink(id, { includeInResume: !currentValue });
    showToast(currentValue ? 'Removed from resume' : 'Added to resume');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const platformIcons = {
    github: Github,
    linkedin: Linkedin,
    twitter: Twitter,
    instagram: Instagram,
    portfolio: Globe,
    other: LinkIcon,
  };

  const platformColors = {
    github: 'from-gray-700 to-gray-900',
    linkedin: 'from-blue-600 to-blue-800',
    twitter: 'from-sky-400 to-blue-600',
    instagram: 'from-pink-500 to-purple-600',
    portfolio: 'from-green-500 to-emerald-600',
    other: 'from-indigo-500 to-purple-600',
  };

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="max-w-4xl mx-auto">
        <div className="mb-8 animate-slideInFromLeft">
          <h1 className="flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-primary" />
            Profile
          </h1>
          <p className="text-muted-foreground mt-2">Manage your account and social presence</p>
        </div>

        {/* Personal Information Card */}
        <Card gradient className="relative overflow-hidden mb-6 animate-fadeIn">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-full blur-3xl" />

          <div className="relative">
            <div className="flex items-center gap-6 mb-8 pb-8 border-b border-indigo-100">
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 animate-float">
                <UserIcon className="w-10 h-10 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{user?.name}</h2>
                <p className="text-muted-foreground">{user?.email}</p>
                {user?.headline && (
                  <p className="text-sm text-primary mt-1 font-medium">{user.headline}</p>
                )}
              </div>
              {!isEditing && (
                <Button onClick={() => setIsEditing(true)} variant="secondary">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              )}
            </div>

            {!isEditing ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                <div className="p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                  <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Full Name</p>
                  <p className="font-medium">{user?.name}</p>
                </div>

                <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-100">
                  <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Email</p>
                  <p className="font-medium">{user?.email}</p>
                </div>

                {user?.phone && (
                  <div className="p-4 bg-gradient-to-br from-pink-50 to-indigo-50 rounded-xl border border-pink-100">
                    <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Phone</p>
                    <p className="font-medium">{user.phone}</p>
                  </div>
                )}

                {user?.location && (
                  <div className="p-4 bg-gradient-to-br from-indigo-50 to-pink-50 rounded-xl border border-indigo-100">
                    <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Location</p>
                    <p className="font-medium">{user.location}</p>
                  </div>
                )}

                <div className="p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                  <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Field of Study</p>
                  <p className="font-medium">{user?.branch}</p>
                </div>

                <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-100">
                  <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Current Year</p>
                  <p className="font-medium">{user?.year}</p>
                </div>

                {user?.bio && (
                  <div className="md:col-span-2 p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100">
                    <p className="text-xs text-muted-foreground mb-2 uppercase tracking-wide">Bio</p>
                    <p className="font-medium leading-relaxed">{user.bio}</p>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 animate-fadeIn">
                <Input
                  name="name"
                  label="Full Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />

                <Input
                  name="email"
                  type="email"
                  label="Email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <Input
                    name="phone"
                    label="Phone (Optional)"
                    placeholder="+1 (555) 000-0000"
                    value={formData.phone}
                    onChange={handleChange}
                  />

                  <Input
                    name="location"
                    label="Location (Optional)"
                    placeholder="City, Country"
                    value={formData.location}
                    onChange={handleChange}
                  />
                </div>

                <Input
                  name="headline"
                  label="Professional Headline (Optional)"
                  placeholder="e.g., Full Stack Developer | AI Enthusiast"
                  value={formData.headline}
                  onChange={handleChange}
                />

                <div className="group">
                  <label className="block mb-2 text-foreground font-medium">Bio (Optional)</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Tell us about yourself..."
                    className="w-full px-4 py-3.5 rounded-xl bg-input-background border-2 border-border focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all duration-200 shadow-sm hover:shadow-md"
                  />
                </div>

                <Select
                  name="branch"
                  label="Field of Study"
                  value={formData.branch}
                  onChange={handleChange}
                  options={FIELDS_OF_STUDY}
                />

                <Select
                  name="year"
                  label="Current Year"
                  value={formData.year}
                  onChange={handleChange}
                  options={YEARS}
                />

                <div className="flex gap-3 mt-8 pt-6 border-t border-border/50">
                  <Button type="submit" variant="gradient">
                    <Save className="w-5 h-5 mr-2" />
                    Save Changes
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setIsEditing(false);
                      setFormData({
                        name: user?.name || '',
                        email: user?.email || '',
                        phone: user?.phone || '',
                        location: user?.location || '',
                        branch: user?.branch || '',
                        year: user?.year || '',
                        bio: user?.bio || '',
                        headline: user?.headline || '',
                      });
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </div>
        </Card>

        {/* Social Links Card */}
        <Card gradient className="animate-fadeIn" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="flex items-center gap-2">
                <LinkIcon className="w-5 h-5 text-primary" />
                Social Links
              </h3>
              <p className="text-sm text-muted-foreground mt-1">Manage your social media profiles</p>
            </div>
            <Button onClick={() => setShowSocialForm(!showSocialForm)} variant="gradient">
              <Plus className="w-4 h-4 mr-2" />
              Add Link
            </Button>
          </div>

          {showSocialForm && (
            <div className="mb-6 p-5 bg-gradient-to-br from-white to-indigo-50/30 rounded-xl border border-indigo-100">
              <h4 className="mb-4">{editingSocialId ? 'Edit' : 'Add'} Social Link</h4>
              <form onSubmit={handleSocialSubmit} className="space-y-4">
                <Select
                  label="Platform"
                  value={socialFormData.platform}
                  onChange={(e) => setSocialFormData({ ...socialFormData, platform: e.target.value as any })}
                  options={[
                    { value: 'github', label: 'GitHub' },
                    { value: 'linkedin', label: 'LinkedIn' },
                    { value: 'twitter', label: 'Twitter' },
                    { value: 'instagram', label: 'Instagram' },
                    { value: 'portfolio', label: 'Portfolio Website' },
                    { value: 'other', label: 'Other' },
                  ]}
                />

                <Input
                  label="URL"
                  placeholder="https://..."
                  value={socialFormData.url}
                  onChange={(e) => setSocialFormData({ ...socialFormData, url: e.target.value })}
                  required
                />

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="includeInResume"
                    checked={socialFormData.includeInResume}
                    onChange={(e) => setSocialFormData({ ...socialFormData, includeInResume: e.target.checked })}
                    className="w-4 h-4 text-primary border-border rounded focus:ring-2 focus:ring-primary"
                  />
                  <label htmlFor="includeInResume" className="text-sm text-muted-foreground cursor-pointer">
                    Include in resume
                  </label>
                </div>

                <div className="flex gap-3">
                  <Button type="submit" variant="gradient">
                    {editingSocialId ? 'Update' : 'Add'} Link
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setShowSocialForm(false);
                      setEditingSocialId(null);
                      setSocialFormData({ platform: 'github', url: '', includeInResume: true });
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          )}

          {socialLinks.length === 0 ? (
            <div className="text-center py-12 bg-gradient-to-br from-white to-indigo-50/30 rounded-xl border-2 border-dashed border-indigo-200">
              <LinkIcon className="w-12 h-12 text-indigo-400 mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground">No social links added yet</p>
              <p className="text-sm text-muted-foreground mt-1">Add your social profiles to enhance your resume</p>
            </div>
          ) : (
            <div className="space-y-3">
              {socialLinks.map((link, index) => {
                const Icon = platformIcons[link.platform];
                return (
                  <div
                    key={link.id}
                    className="flex items-center gap-4 p-4 bg-gradient-to-br from-white to-indigo-50/30 rounded-xl border border-indigo-100 hover:shadow-md transition-all animate-fadeIn"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className={`w-10 h-10 bg-gradient-to-br ${platformColors[link.platform]} rounded-lg flex items-center justify-center shadow-md flex-shrink-0`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium capitalize">{link.platform}</p>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary hover:underline flex items-center gap-1 truncate"
                      >
                        {link.url}
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleIncludeInResume(link.id, link.includeInResume)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                          link.includeInResume
                            ? 'bg-green-100 text-green-700 border border-green-200'
                            : 'bg-gray-100 text-gray-600 border border-gray-200'
                        }`}
                      >
                        {link.includeInResume ? 'In Resume' : 'Hidden'}
                      </button>
                      <Button variant="ghost" onClick={() => handleEditSocial(link)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDeleteSocial(link.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
