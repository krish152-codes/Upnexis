import { useState } from 'react';
import { FolderTree, Plus, Edit, Trash2, Search, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Select } from '../components/Select';
import { EmptyState } from '../components/EmptyState';
import { Toast } from '../components/Toast';
import { DOMAIN_CATEGORIES } from '../utils/domains';

export function Domains() {
  const { domains, addDomain, updateDomain, deleteDomain } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: DOMAIN_CATEGORIES[0].category,
    isCustom: false,
  });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingId) {
      updateDomain(editingId, formData);
      showToast('Domain updated successfully!');
      setEditingId(null);
    } else {
      addDomain(formData);
      showToast('Domain added successfully!');
    }

    setFormData({ name: '', category: DOMAIN_CATEGORIES[0].category, isCustom: false });
    setShowForm(false);
  };

  const handleEdit = (domain: any) => {
    setFormData({
      name: domain.name,
      category: domain.category,
      isCustom: domain.isCustom,
    });
    setEditingId(domain.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this domain?')) {
      deleteDomain(id);
      showToast('Domain deleted successfully!');
    }
  };

  const handleAddFromList = (domainName: string, category: string) => {
    addDomain({
      name: domainName,
      category,
      isCustom: false,
    });
    showToast('Domain added from library!');
  };

  const filteredDomains = domains.filter((d) =>
    d.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8 animate-slideInFromLeft">
          <div>
            <h1 className="flex items-center gap-3">
              <FolderTree className="w-8 h-8 text-primary" />
              Domains
            </h1>
            <p className="text-muted-foreground mt-2">Select or create your fields of study</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)} variant="gradient">
            <Plus className="w-5 h-5 mr-2" />
            {showForm ? 'Cancel' : 'Add Domain'}
          </Button>
        </div>

        {showForm && (
          <Card gradient className="mb-8 animate-scaleIn">
            <h3 className="mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              {editingId ? 'Edit Domain' : 'Add New Domain'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                label="Domain Name"
                placeholder="e.g., Data Science, Machine Learning"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />

              <Select
                label="Category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                options={DOMAIN_CATEGORIES.map((cat) => ({
                  value: cat.category,
                  label: cat.category,
                }))}
              />

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isCustom"
                  checked={formData.isCustom}
                  onChange={(e) => setFormData({ ...formData, isCustom: e.target.checked })}
                  className="w-4 h-4 text-primary border-border rounded focus:ring-2 focus:ring-primary"
                />
                <label htmlFor="isCustom" className="text-sm text-muted-foreground cursor-pointer">
                  This is a custom domain
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="gradient">
                  {editingId ? 'Update Domain' : 'Add Domain'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setFormData({ name: '', category: DOMAIN_CATEGORIES[0].category, isCustom: false });
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {domains.length === 0 && !showForm ? (
          <EmptyState
            icon={<FolderTree className="w-24 h-24 animate-float" />}
            title="No domains added yet"
            description="Start by adding domains from our library or create your own custom domains to organize your learning journey."
            actionLabel="Add Your First Domain"
            onAction={() => setShowForm(true)}
          />
        ) : domains.length > 0 ? (
          <>
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search domains..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDomains.map((domain, index) => (
                <Card key={domain.id} gradient hover className="animate-fadeIn" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="mb-2">{domain.name}</h4>
                      <p className="text-xs text-muted-foreground">{domain.category}</p>
                      {domain.isCustom && (
                        <span className="inline-block mt-2 text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full border border-purple-200">
                          Custom
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4 border-t border-indigo-100">
                    <Button
                      variant="ghost"
                      className="flex-1"
                      onClick={() => handleEdit(domain)}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDelete(domain.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </>
        ) : null}

        {!showForm && (
          <div className="mt-12">
            <h3 className="mb-6 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Domain Library
            </h3>
            <div className="space-y-6">
              {DOMAIN_CATEGORIES.map((category, catIndex) => (
                <Card key={category.category} gradient className="animate-fadeIn" style={{ animationDelay: `${catIndex * 0.1}s` }}>
                  <h4 className="mb-4 text-primary">{category.category}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {category.domains.map((domain) => {
                      const alreadyAdded = domains.some((d) => d.name === domain);
                      return (
                        <button
                          key={domain}
                          onClick={() => !alreadyAdded && handleAddFromList(domain, category.category)}
                          disabled={alreadyAdded}
                          className={`text-left p-3 rounded-lg border transition-all ${
                            alreadyAdded
                              ? 'bg-green-50 border-green-200 text-green-700 cursor-not-allowed'
                              : 'bg-white border-indigo-100 hover:border-indigo-300 hover:shadow-md hover:scale-105'
                          }`}
                        >
                          <span className="text-sm">{domain}</span>
                          {alreadyAdded && (
                            <span className="ml-2 text-xs">✓</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
