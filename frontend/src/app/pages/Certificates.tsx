import { useState } from 'react';
import { Award, Plus, Edit, Trash2, Search, Trophy, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { EmptyState } from '../components/EmptyState';
import { Toast } from '../components/Toast';

export function Certificates() {
  const { certificates, achievements, addCertificate, updateCertificate, deleteCertificate, addAchievement, updateAchievement, deleteAchievement } = useApp();
  const [showCertForm, setShowCertForm] = useState(false);
  const [showAchForm, setShowAchForm] = useState(false);
  const [editingCertId, setEditingCertId] = useState<string | null>(null);
  const [editingAchId, setEditingAchId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'certificates' | 'achievements'>('certificates');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const [certFormData, setCertFormData] = useState({
    title: '',
    issuer: '',
    date: '',
    credentialUrl: '',
  });

  const [achFormData, setAchFormData] = useState({
    title: '',
    description: '',
    date: '',
  });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleCertSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingCertId) {
      updateCertificate(editingCertId, certFormData);
      showToast('Certificate updated successfully!');
      setEditingCertId(null);
    } else {
      addCertificate(certFormData);
      showToast('Certificate added successfully!');
    }

    setCertFormData({ title: '', issuer: '', date: '', credentialUrl: '' });
    setShowCertForm(false);
  };

  const handleAchSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingAchId) {
      updateAchievement(editingAchId, achFormData);
      showToast('Achievement updated successfully!');
      setEditingAchId(null);
    } else {
      addAchievement(achFormData);
      showToast('Achievement added successfully!');
    }

    setAchFormData({ title: '', description: '', date: '' });
    setShowAchForm(false);
  };

  const handleEditCert = (cert: any) => {
    setCertFormData({
      title: cert.title,
      issuer: cert.issuer,
      date: cert.date,
      credentialUrl: cert.credentialUrl || '',
    });
    setEditingCertId(cert.id);
    setShowCertForm(true);
  };

  const handleEditAch = (ach: any) => {
    setAchFormData({
      title: ach.title,
      description: ach.description,
      date: ach.date,
    });
    setEditingAchId(ach.id);
    setShowAchForm(true);
  };

  const handleDeleteCert = (id: string) => {
    if (confirm('Are you sure you want to delete this certificate?')) {
      deleteCertificate(id);
      showToast('Certificate deleted successfully!');
    }
  };

  const handleDeleteAch = (id: string) => {
    if (confirm('Are you sure you want to delete this achievement?')) {
      deleteAchievement(id);
      showToast('Achievement deleted successfully!');
    }
  };

  const filteredCertificates = certificates.filter((c) =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.issuer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredAchievements = achievements.filter((a) =>
    a.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8 animate-slideInFromLeft">
          <div>
            <h1 className="flex items-center gap-3">
              <Award className="w-8 h-8 text-primary" />
              Certificates & Achievements
            </h1>
            <p className="text-muted-foreground mt-2">Showcase your credentials and accomplishments</p>
          </div>
          <Button
            onClick={() => activeTab === 'certificates' ? setShowCertForm(!showCertForm) : setShowAchForm(!showAchForm)}
            variant="gradient"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add {activeTab === 'certificates' ? 'Certificate' : 'Achievement'}
          </Button>
        </div>

        <div className="flex gap-2 mb-6 animate-slideInFromLeft">
          <button
            onClick={() => {
              setActiveTab('certificates');
              setShowCertForm(false);
              setShowAchForm(false);
            }}
            className={`px-5 py-2.5 rounded-xl whitespace-nowrap transition-all duration-300 transform hover:scale-105 shadow-sm ${
              activeTab === 'certificates'
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30'
                : 'bg-white text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 border border-indigo-100'
            }`}
          >
            <Award className="w-4 h-4 inline mr-2" />
            Certificates
          </button>
          <button
            onClick={() => {
              setActiveTab('achievements');
              setShowCertForm(false);
              setShowAchForm(false);
            }}
            className={`px-5 py-2.5 rounded-xl whitespace-nowrap transition-all duration-300 transform hover:scale-105 shadow-sm ${
              activeTab === 'achievements'
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/30'
                : 'bg-white text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 border border-indigo-100'
            }`}
          >
            <Trophy className="w-4 h-4 inline mr-2" />
            Achievements
          </button>
        </div>

        {activeTab === 'certificates' && showCertForm && (
          <Card gradient className="mb-8 animate-scaleIn">
            <h3 className="mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              {editingCertId ? 'Edit Certificate' : 'Add Certificate'}
            </h3>
            <form onSubmit={handleCertSubmit} className="space-y-5">
              <Input
                label="Certificate Title"
                placeholder="e.g., AWS Certified Solutions Architect"
                value={certFormData.title}
                onChange={(e) => setCertFormData({ ...certFormData, title: e.target.value })}
                required
              />

              <Input
                label="Issuing Organization"
                placeholder="e.g., Amazon Web Services"
                value={certFormData.issuer}
                onChange={(e) => setCertFormData({ ...certFormData, issuer: e.target.value })}
                required
              />

              <Input
                label="Issue Date"
                type="date"
                value={certFormData.date}
                onChange={(e) => setCertFormData({ ...certFormData, date: e.target.value })}
                required
              />

              <Input
                label="Credential URL (Optional)"
                placeholder="https://..."
                value={certFormData.credentialUrl}
                onChange={(e) => setCertFormData({ ...certFormData, credentialUrl: e.target.value })}
              />

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="gradient">
                  {editingCertId ? 'Update Certificate' : 'Add Certificate'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setShowCertForm(false);
                    setEditingCertId(null);
                    setCertFormData({ title: '', issuer: '', date: '', credentialUrl: '' });
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {activeTab === 'achievements' && showAchForm && (
          <Card gradient className="mb-8 animate-scaleIn">
            <h3 className="mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              {editingAchId ? 'Edit Achievement' : 'Add Achievement'}
            </h3>
            <form onSubmit={handleAchSubmit} className="space-y-5">
              <Input
                label="Achievement Title"
                placeholder="e.g., Won National Hackathon"
                value={achFormData.title}
                onChange={(e) => setAchFormData({ ...achFormData, title: e.target.value })}
                required
              />

              <div className="group">
                <label className="block mb-2 text-foreground font-medium">Description</label>
                <textarea
                  placeholder="Describe your achievement..."
                  value={achFormData.description}
                  onChange={(e) => setAchFormData({ ...achFormData, description: e.target.value })}
                  required
                  rows={4}
                  className="w-full px-4 py-3.5 rounded-xl bg-input-background border-2 border-border focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all duration-200 shadow-sm hover:shadow-md"
                />
              </div>

              <Input
                label="Date"
                type="date"
                value={achFormData.date}
                onChange={(e) => setAchFormData({ ...achFormData, date: e.target.value })}
                required
              />

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="gradient">
                  {editingAchId ? 'Update Achievement' : 'Add Achievement'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setShowAchForm(false);
                    setEditingAchId(null);
                    setAchFormData({ title: '', description: '', date: '' });
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {activeTab === 'certificates' && certificates.length === 0 && !showCertForm ? (
          <EmptyState
            icon={<Award className="w-24 h-24 animate-float" />}
            title="No certificates yet"
            description="Add your professional certifications and credentials to enhance your profile."
            actionLabel="Add Your First Certificate"
            onAction={() => setShowCertForm(true)}
          />
        ) : activeTab === 'achievements' && achievements.length === 0 && !showAchForm ? (
          <EmptyState
            icon={<Trophy className="w-24 h-24 animate-float" />}
            title="No achievements yet"
            description="Showcase your accomplishments, awards, and recognitions."
            actionLabel="Add Your First Achievement"
            onAction={() => setShowAchForm(true)}
          />
        ) : (
          <>
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder={`Search ${activeTab}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12"
                />
              </div>
            </div>

            {activeTab === 'certificates' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredCertificates.map((cert, index) => (
                  <Card key={cert.id} gradient hover className="animate-fadeIn" style={{ animationDelay: `${index * 0.1}s` }}>
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30 flex-shrink-0">
                        <Award className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="mb-1">{cert.title}</h4>
                        <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                      </div>
                    </div>

                    <div className="mb-4 p-3 bg-gradient-to-br from-white to-indigo-50/30 rounded-lg border border-indigo-100">
                      <p className="text-xs text-muted-foreground mb-1">Issue Date</p>
                      <p className="text-sm font-medium">{new Date(cert.date).toLocaleDateString()}</p>
                      {cert.credentialUrl && (
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline mt-2 block"
                        >
                          View Credential →
                        </a>
                      )}
                    </div>

                    <div className="flex gap-2 pt-4 border-t border-indigo-100">
                      <Button variant="ghost" className="flex-1" onClick={() => handleEditCert(cert)}>
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDeleteCert(cert.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {activeTab === 'achievements' && (
              <div className="grid grid-cols-1 gap-5">
                {filteredAchievements.map((ach, index) => (
                  <Card key={ach.id} gradient hover className="animate-fadeIn" style={{ animationDelay: `${index * 0.1}s` }}>
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-yellow-500/30 flex-shrink-0">
                        <Star className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="mb-2">{ach.title}</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">{ach.description}</p>
                      </div>
                    </div>

                    <div className="mb-4 p-3 bg-gradient-to-br from-white to-yellow-50/30 rounded-lg border border-yellow-100">
                      <p className="text-xs text-muted-foreground mb-1">Date</p>
                      <p className="text-sm font-medium">{new Date(ach.date).toLocaleDateString()}</p>
                    </div>

                    <div className="flex gap-2 pt-4 border-t border-indigo-100">
                      <Button variant="ghost" className="flex-1" onClick={() => handleEditAch(ach)}>
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDeleteAch(ach.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
