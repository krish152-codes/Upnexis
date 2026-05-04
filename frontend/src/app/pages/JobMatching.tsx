// frontend/src/app/pages/JobMatching.tsx
// Real-time jobs via Adzuna + AI match scoring + Apply on Site + Apply via Email

import { useState, useEffect, useCallback } from 'react';
import {
  Briefcase, MapPin, DollarSign, Search, ExternalLink,
  Zap, Target, RefreshCw, Mail, ChevronDown, ChevronUp,
  AlertCircle, Globe, Loader2,
} from 'lucide-react';
import { Card } from '../components/Card';
import { useApp } from '../context/AppContext';
import { jobsAPI, matchScoreAPI } from '../services/api';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  full_description: string;
  salary_display: string;
  url: string;
  contract_type: string;
  posted_at: string;
  category: string;
  source: string;
  matchData?: {
    match_score: string;
    match_percentage: number;
    missing_skills: string[];
    matching_skills: string[];
    suggestions: string;
  } | null;
  matchLoading?: boolean;
}

function MatchScoreRing({ score, loading }: { score: number; loading?: boolean }) {
  const color = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#6366f1';
  if (loading) {
    return (
      <div className="w-14 h-14 flex items-center justify-center flex-shrink-0">
        <Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
      </div>
    );
  }
  return (
    <div className="relative w-14 h-14 flex items-center justify-center flex-shrink-0">
      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
        <circle cx="28" cy="28" r="22" fill="none" stroke="#e0e7ff" strokeWidth="5" />
        <circle
          cx="28" cy="28" r="22" fill="none" stroke={color} strokeWidth="5"
          strokeDasharray={`${2 * Math.PI * 22}`}
          strokeDashoffset={`${2 * Math.PI * 22 * (1 - score / 100)}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      <span className="absolute text-xs font-bold" style={{ color }}>
        {score > 0 ? `${score}%` : '—'}
      </span>
    </div>
  );
}

function JobCard({ job, onComputeMatch }: { job: Job; onComputeMatch: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false);

  const emailSubject = encodeURIComponent(`Job Application — ${job.title} at ${job.company}`);
  const emailBody = encodeURIComponent(
    `Dear Hiring Manager,\n\nI am writing to express my interest in the ${job.title} position at ${job.company}.\n\nPlease find my resume attached.\n\nBest regards,\n[Your Name]`
  );

  return (
    <Card gradient hover className="animate-fadeIn">
      <div className="flex items-start gap-4">
        <MatchScoreRing score={job.matchData?.match_percentage ?? 0} loading={job.matchLoading} />

        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-start justify-between gap-2 mb-1">
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{job.title}</h3>
              <p className="text-sm text-indigo-600 font-medium">{job.company}</p>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              {/* Apply via Email */}
              <a
                href={`mailto:?subject=${emailSubject}&body=${emailBody}`}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-medium transition-colors border border-amber-200"
                title="Apply via Email (opens your mail client)"
              >
                <Mail className="w-3 h-3" /> Email
              </a>
              {/* Apply on Site */}
              <a
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-xs font-medium transition-colors border border-indigo-200"
                title="Apply on job site"
              >
                Apply <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-muted-foreground mb-2 line-clamp-2">{job.description}</p>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-2">
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
            <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{job.salary_display}</span>
            <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100 font-medium">
              {job.contract_type}
            </span>
            {job.source === 'sample' && (
              <span className="px-2 py-0.5 rounded-full bg-gray-50 text-gray-500 border border-gray-100">Sample</span>
            )}
            <span className="ml-auto">{job.posted_at}</span>
          </div>

          {/* AI Match Details */}
          {job.matchData && (
            <div className="mt-2 p-3 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 rounded-xl border border-indigo-100">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-3.5 h-3.5 text-indigo-500" />
                <span className="text-xs font-semibold text-indigo-700">AI Match Analysis</span>
                <span className="ml-auto text-xs font-bold text-indigo-600">{job.matchData.match_score}</span>
              </div>
              {job.matchData.missing_skills.length > 0 && (
                <div className="mb-1.5">
                  <p className="text-xs text-red-600 font-medium mb-1">Missing skills:</p>
                  <div className="flex flex-wrap gap-1">
                    {job.matchData.missing_skills.slice(0, 5).map((s) => (
                      <span key={s} className="px-1.5 py-0.5 rounded-full text-xs bg-red-50 text-red-600 border border-red-100">{s}</span>
                    ))}
                  </div>
                </div>
              )}
              {job.matchData.matching_skills.length > 0 && (
                <div className="mb-1.5">
                  <p className="text-xs text-green-600 font-medium mb-1">You have:</p>
                  <div className="flex flex-wrap gap-1">
                    {job.matchData.matching_skills.slice(0, 5).map((s) => (
                      <span key={s} className="px-1.5 py-0.5 rounded-full text-xs bg-green-50 text-green-700 border border-green-100">✓ {s}</span>
                    ))}
                  </div>
                </div>
              )}
              {job.matchData.suggestions && (
                <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">{job.matchData.suggestions}</p>
              )}
            </div>
          )}

          {/* Compute Match Button */}
          {!job.matchData && !job.matchLoading && (
            <button
              onClick={() => onComputeMatch(job.id)}
              className="mt-2 text-xs text-indigo-500 hover:text-indigo-700 font-medium flex items-center gap-1 transition-colors"
            >
              <Zap className="w-3 h-3" /> Compute AI Match Score
            </button>
          )}

          {/* Expand */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-2 text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1 transition-colors"
          >
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {expanded ? 'Show less' : 'Full description'}
          </button>
          {expanded && (
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              {job.full_description || job.description}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

export function JobMatching() {
  const { skills, domains } = useApp();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchDomain, setSearchDomain] = useState('');
  const [locationInput, setLocationInput] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [apiNote, setApiNote] = useState<string | null>(null);

  const userSkillNames = skills.map((s) => s.name);

  // Default to user's first domain
  useEffect(() => {
    const first = domains[0]?.name || 'software developer';
    setSearchDomain(first);
  }, [domains]);

  const fetchJobs = useCallback(async (domainOverride?: string) => {
    const domain = domainOverride ?? searchDomain;
    if (!domain.trim()) return;
    setIsLoading(true);
    setError(null);
    setJobs([]);
    try {
      const res = await jobsAPI.list({ domain, location: locationInput });
      setJobs(res.jobs.map((j: any) => ({ ...j, matchData: null, matchLoading: false })));
      setApiNote(res.note ?? null);
    } catch (e: any) {
      setError(e?.message || 'Failed to fetch jobs. Make sure backend is running.');
    } finally {
      setIsLoading(false);
    }
  }, [searchDomain, locationInput]);

  // Auto-fetch on domain set
  useEffect(() => {
    if (searchDomain) fetchJobs(searchDomain);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchDomain]);

  const computeMatch = async (jobId: string) => {
    const job = jobs.find((j) => j.id === jobId);
    if (!job || userSkillNames.length === 0) return;
    setJobs((prev) => prev.map((j) => j.id === jobId ? { ...j, matchLoading: true } : j));
    try {
      const result = await matchScoreAPI.compute(userSkillNames, job.full_description || job.description);
      setJobs((prev) => prev.map((j) => j.id === jobId ? { ...j, matchData: result, matchLoading: false } : j));
    } catch {
      setJobs((prev) => prev.map((j) => j.id === jobId ? { ...j, matchLoading: false } : j));
    }
  };

  const filtered = jobs.filter((j) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !q || j.title.toLowerCase().includes(q) || j.company.toLowerCase().includes(q);
    const matchesType = filterType === 'All' || j.contract_type?.toLowerCase().includes(filterType.toLowerCase());
    return matchesSearch && matchesType;
  });

  const highMatch = filtered.filter((j) => (j.matchData?.match_percentage ?? 0) >= 75).length;

  return (
    <div className="p-4 md:p-8 min-h-screen bg-gradient-to-br from-indigo-50/30 via-purple-50/30 to-pink-50/30 dark:from-gray-950 dark:to-indigo-950/20">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-6 animate-slideInFromLeft">
          <h1 className="flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-primary" />
            Job Search
          </h1>
          <p className="text-muted-foreground mt-1">
            Real-time jobs for any domain · AI match scoring · Two apply options
          </p>
        </div>

        {/* Search Controls */}
        <Card gradient className="mb-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Your Domain / Field</label>
              <input
                value={searchDomain}
                onChange={(e) => setSearchDomain(e.target.value)}
                placeholder="e.g. Data Science, Mechanical Engineering, Law..."
                className="w-full px-3 py-2 rounded-xl border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Location (optional)</label>
              <input
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                placeholder="e.g. London, Bangalore, Remote..."
                className="w-full px-3 py-2 rounded-xl border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-sm"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={() => fetchJobs()}
                disabled={isLoading || !searchDomain.trim()}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-medium shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                {isLoading ? 'Searching...' : 'Search Jobs'}
              </button>
            </div>
          </div>
        </Card>

        {/* API Note banner */}
        {apiNote && (
          <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-sm text-amber-700">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>
              <strong>Sample data shown. </strong>{apiNote}{' '}
              <a href="https://developer.adzuna.com/" target="_blank" rel="noopener noreferrer" className="underline font-medium">
                Get free Adzuna API keys →
              </a>
            </span>
          </div>
        )}

        {/* Stats */}
        {jobs.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              { label: 'Jobs Found', value: filtered.length, icon: Globe, color: 'from-indigo-500 to-purple-600' },
              { label: 'High AI Match', value: highMatch, icon: Zap, color: 'from-green-500 to-emerald-600' },
              { label: 'Your Skills', value: skills.length, icon: Target, color: 'from-amber-500 to-orange-600' },
            ].map((stat, i) => (
              <Card key={i} gradient hover className="animate-fadeIn" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 bg-gradient-to-br ${stat.color} rounded-xl shadow-lg`}>
                    <stat.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Filter Row */}
        {jobs.length > 0 && (
          <div className="flex gap-3 mb-4 flex-wrap animate-fadeIn">
            <div className="flex-1 min-w-48 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter results..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-sm"
              />
            </div>
            {['All', 'Full-time', 'Part-time', 'Remote', 'Contract', 'Government'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                  filterType === type
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg'
                    : 'bg-white border border-indigo-200 text-gray-600 hover:border-indigo-400'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        )}

        {/* No skills warning */}
        {userSkillNames.length === 0 && jobs.length > 0 && (
          <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-200 flex items-center gap-2 text-sm text-blue-700">
            <Zap className="w-4 h-4 flex-shrink-0" />
            <span>Add skills on the <strong>Skills</strong> page to unlock AI match scoring for each job.</span>
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            <p className="text-sm text-muted-foreground">Searching jobs for <strong>{searchDomain}</strong>...</p>
          </div>
        )}

        {/* Error */}
        {error && !isLoading && (
          <Card gradient>
            <div className="flex items-center gap-3 py-4 text-red-600">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <div>
                <p className="font-medium">Failed to load jobs</p>
                <p className="text-sm text-red-500 mt-0.5">{error}</p>
              </div>
            </div>
          </Card>
        )}

        {/* Job Cards */}
        {!isLoading && !error && (
          <div className="space-y-4">
            {filtered.map((job, i) => (
              <div key={job.id} style={{ animationDelay: `${i * 0.05}s` }}>
                <JobCard job={job} onComputeMatch={computeMatch} />
              </div>
            ))}

            {filtered.length === 0 && jobs.length > 0 && (
              <Card gradient>
                <div className="text-center py-10">
                  <Briefcase className="w-12 h-12 text-indigo-300 mx-auto mb-3" />
                  <p className="font-medium text-gray-600">No jobs match your filter</p>
                  <p className="text-sm text-muted-foreground mt-1">Try clearing search or changing the type filter</p>
                </div>
              </Card>
            )}

            {jobs.length === 0 && !isLoading && !error && (
              <Card gradient>
                <div className="text-center py-12">
                  <Briefcase className="w-16 h-16 text-indigo-200 mx-auto mb-4" />
                  <h3 className="text-gray-600 font-medium mb-2">Search for Jobs in Any Domain</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                    Enter your field above — IT, Engineering, Medical, Law, Business, Creative, Government Exams — and click Search Jobs.
                  </p>
                </div>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
