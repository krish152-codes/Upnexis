import { User, Task, Skill, Certificate, Achievement, SocialLink } from '../context/AppContext';
import { Mail, Phone, MapPin, Github, Linkedin, Twitter, Instagram, Globe, Link as LinkIcon, Calendar } from 'lucide-react';

interface ResumeTemplateProps {
  user: User;
  completedTasks: Task[];
  skills: Skill[];
  certificates: Certificate[];
  achievements: Achievement[];
  socialLinks: SocialLink[];
}

const SocialIcon = ({ platform }: { platform: SocialLink['platform'] }) => {
  const icons = {
    github: Github,
    linkedin: Linkedin,
    twitter: Twitter,
    instagram: Instagram,
    portfolio: Globe,
    other: LinkIcon,
  };
  const Icon = icons[platform];
  return <Icon className="w-4 h-4" />;
};

export function ProfessionalTemplate({ user, completedTasks, skills, certificates, achievements, socialLinks }: ResumeTemplateProps) {
  const resumeLinks = socialLinks.filter(link => link.includeInResume);
  const skillsByDomain = skills.reduce((acc, skill) => {
    if (!acc[skill.domain]) acc[skill.domain] = [];
    acc[skill.domain].push(skill);
    return acc;
  }, {} as Record<string, Skill[]>);

  // Extract all technologies for keywords section (ATS optimization)
  const allTechnologies = Array.from(new Set(skills.flatMap(s => s.technologies)));
  const allSkillNames = skills.map(s => s.name);

  return (
    <div className="bg-white p-12" style={{ width: '210mm', minHeight: '297mm', fontFamily: 'Arial, sans-serif' }}>
      {/* Header - ATS Optimized (no icons, plain text) */}
      <div className="border-b-2 border-black pb-4 mb-6">
        <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#000', marginBottom: '8px', textTransform: 'uppercase' }}>
          {user.name}
        </h1>
        {user.headline && <p style={{ fontSize: '14px', color: '#000', marginBottom: '8px' }}>{user.headline}</p>}

        <div style={{ fontSize: '12px', color: '#000', lineHeight: '1.6' }}>
          {user.email && <span>{user.email}</span>}
          {user.phone && <span> | {user.phone}</span>}
          {user.location && <span> | {user.location}</span>}
        </div>

        {resumeLinks.length > 0 && (
          <div style={{ fontSize: '12px', color: '#000', marginTop: '6px' }}>
            {resumeLinks.map((link, index) => (
              <span key={link.id}>
                {link.platform.toUpperCase()}: {link.url}
                {index < resumeLinks.length - 1 && ' | '}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Professional Summary - ATS Optimized */}
      {user.bio && (
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#000', marginBottom: '10px', textTransform: 'uppercase', borderBottom: '2px solid #000', paddingBottom: '4px' }}>
            PROFESSIONAL SUMMARY
          </h2>
          <p style={{ fontSize: '12px', color: '#000', lineHeight: '1.6' }}>{user.bio}</p>
        </div>
      )}

      {/* Education - ATS Optimized */}
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#000', marginBottom: '10px', textTransform: 'uppercase', borderBottom: '2px solid #000', paddingBottom: '4px' }}>
          EDUCATION
        </h2>
        <div style={{ fontSize: '12px', color: '#000' }}>
          <p style={{ fontWeight: 'bold', marginBottom: '4px' }}>{user.branch}</p>
          <p>{user.year}</p>
        </div>
      </div>

      {/* Core Skills - ATS Optimized */}
      {allSkillNames.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#000', marginBottom: '10px', textTransform: 'uppercase', borderBottom: '2px solid #000', paddingBottom: '4px' }}>
            CORE SKILLS
          </h2>
          <p style={{ fontSize: '12px', color: '#000', lineHeight: '1.6' }}>
            {allSkillNames.join(' • ')}
          </p>
        </div>
      )}

      {/* Technical Skills/Technologies - ATS Optimized */}
      {allTechnologies.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#000', marginBottom: '10px', textTransform: 'uppercase', borderBottom: '2px solid #000', paddingBottom: '4px' }}>
            TECHNICAL SKILLS
          </h2>
          <p style={{ fontSize: '12px', color: '#000', lineHeight: '1.6' }}>
            {allTechnologies.join(' • ')}
          </p>
        </div>
      )}

      {/* Projects & Experience - ATS Optimized */}
      {completedTasks.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#000', marginBottom: '10px', textTransform: 'uppercase', borderBottom: '2px solid #000', paddingBottom: '4px' }}>
            PROJECTS & EXPERIENCE
          </h2>
          {completedTasks.map((task) => (
            <div key={task.id} style={{ marginBottom: '16px' }}>
              <h3 style={{ fontSize: '13px', fontWeight: 'bold', color: '#000', marginBottom: '4px' }}>
                {task.title}
              </h3>
              {task.completedAt && (
                <p style={{ fontSize: '11px', color: '#000', marginBottom: '4px' }}>
                  {new Date(task.completedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
              )}
              <p style={{ fontSize: '12px', color: '#000', marginBottom: '4px', lineHeight: '1.5' }}>
                {task.description}
              </p>
              <p style={{ fontSize: '12px', color: '#000', lineHeight: '1.5' }}>
                <strong>Outcome:</strong> {task.outcome}
              </p>
              {task.technologies && task.technologies.length > 0 && (
                <p style={{ fontSize: '11px', color: '#000', marginTop: '4px' }}>
                  <strong>Technologies:</strong> {task.technologies.join(', ')}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Certifications - ATS Optimized */}
      {certificates.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#000', marginBottom: '10px', textTransform: 'uppercase', borderBottom: '2px solid #000', paddingBottom: '4px' }}>
            CERTIFICATIONS
          </h2>
          {certificates.map((cert) => (
            <div key={cert.id} style={{ marginBottom: '12px' }}>
              <p style={{ fontSize: '12px', fontWeight: 'bold', color: '#000', marginBottom: '4px' }}>
                {cert.title}
              </p>
              <p style={{ fontSize: '12px', color: '#000' }}>
                {cert.issuer} | {new Date(cert.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </p>
            </div>
          ))}
        </div>
      )}

      {achievements.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 'bold', color: '#000', marginBottom: '10px', textTransform: 'uppercase', borderBottom: '2px solid #000', paddingBottom: '4px' }}>
            ACHIEVEMENTS & AWARDS
          </h2>
          {achievements.map((ach) => (
            <div key={ach.id} style={{ marginBottom: '12px' }}>
              <p style={{ fontSize: '12px', fontWeight: 'bold', color: '#000', marginBottom: '4px' }}>
                {ach.title}
              </p>
              <p style={{ fontSize: '12px', color: '#000', marginBottom: '4px', lineHeight: '1.5' }}>
                {ach.description}
              </p>
              <p style={{ fontSize: '11px', color: '#000' }}>
                {new Date(ach.date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ModernTemplate({ user, completedTasks, skills, certificates, achievements, socialLinks }: ResumeTemplateProps) {
  const resumeLinks = socialLinks.filter(link => link.includeInResume);
  const allSkills = skills.map(s => s.name);

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-12" style={{ width: '210mm', minHeight: '297mm' }}>
      <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* Header - Colorful */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white p-8">
          <h1 className="text-5xl font-bold mb-2">{user.name}</h1>
          {user.headline && <p className="text-xl opacity-90 mb-4">{user.headline}</p>}

          <div className="flex flex-wrap gap-4 text-sm">
            {user.email && <span className="flex items-center gap-2"><Mail className="w-4 h-4" />{user.email}</span>}
            {user.phone && <span className="flex items-center gap-2"><Phone className="w-4 h-4" />{user.phone}</span>}
            {user.location && <span className="flex items-center gap-2"><MapPin className="w-4 h-4" />{user.location}</span>}
          </div>

          {resumeLinks.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-4">
              {resumeLinks.map((link) => (
                <a key={link.id} href={link.url} className="flex items-center gap-1.5 bg-white/20 px-3 py-1.5 rounded-full text-sm hover:bg-white/30">
                  <SocialIcon platform={link.platform} />
                  <span className="capitalize">{link.platform}</span>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="p-8">
          {/* Bio */}
          {user.bio && (
            <div className="mb-6 p-4 bg-indigo-50 rounded-xl">
              <p className="text-gray-700 leading-relaxed">{user.bio}</p>
            </div>
          )}

          {/* Two Column Layout */}
          <div className="grid grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="col-span-1 space-y-6">
              {/* Education */}
              <div>
                <h2 className="text-lg font-bold text-indigo-600 mb-3 pb-2 border-b-2 border-indigo-200">Education</h2>
                <p className="font-semibold text-gray-900">{user.branch}</p>
                <p className="text-sm text-gray-600">{user.year}</p>
              </div>

              {/* Skills */}
              {allSkills.length > 0 && (
                <div>
                  <h2 className="text-lg font-bold text-indigo-600 mb-3 pb-2 border-b-2 border-indigo-200">Skills</h2>
                  <div className="flex flex-wrap gap-2">
                    {allSkills.map((skill, idx) => (
                      <span key={idx} className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded-lg text-xs font-medium">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Certificates */}
              {certificates.length > 0 && (
                <div>
                  <h2 className="text-lg font-bold text-indigo-600 mb-3 pb-2 border-b-2 border-indigo-200">Certificates</h2>
                  {certificates.map((cert) => (
                    <div key={cert.id} className="mb-3">
                      <p className="font-medium text-sm text-gray-900">{cert.title}</p>
                      <p className="text-xs text-gray-600">{cert.issuer}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column */}
            <div className="col-span-2 space-y-6">
              {/* Projects */}
              {completedTasks.length > 0 && (
                <div>
                  <h2 className="text-lg font-bold text-indigo-600 mb-3 pb-2 border-b-2 border-indigo-200">Projects</h2>
                  {completedTasks.map((task) => (
                    <div key={task.id} className="mb-4 p-4 bg-gray-50 rounded-xl">
                      <h3 className="font-bold text-gray-900 mb-1">{task.title}</h3>
                      <p className="text-sm text-gray-700 mb-2">{task.description}</p>
                      <p className="text-xs text-indigo-600 font-medium">{task.outcome}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Achievements */}
              {achievements.length > 0 && (
                <div>
                  <h2 className="text-lg font-bold text-indigo-600 mb-3 pb-2 border-b-2 border-indigo-200">Achievements</h2>
                  {achievements.map((ach) => (
                    <div key={ach.id} className="mb-3">
                      <p className="font-semibold text-gray-900">{ach.title}</p>
                      <p className="text-sm text-gray-700">{ach.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MinimalTemplate({ user, completedTasks, skills, certificates, achievements, socialLinks }: ResumeTemplateProps) {
  const resumeLinks = socialLinks.filter(link => link.includeInResume);
  const allSkills = skills.map(s => s.name);

  return (
    <div className="bg-white p-12 font-mono" style={{ width: '210mm', minHeight: '297mm' }}>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-5xl font-bold text-gray-900 mb-1">{user.name}</h1>
        {user.headline && <p className="text-lg text-gray-600 mb-3">{user.headline}</p>}

        <div className="text-sm text-gray-600 space-y-1">
          {user.email && <p>{user.email}</p>}
          {user.phone && <p>{user.phone}</p>}
          {user.location && <p>{user.location}</p>}
          {resumeLinks.map((link) => (
            <p key={link.id}>
              <span className="capitalize">{link.platform}:</span> {link.url}
            </p>
          ))}
        </div>
      </div>

      <div className="border-t-2 border-gray-900 pt-6">
        {/* Bio */}
        {user.bio && (
          <div className="mb-8">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-2">About</h2>
            <p className="text-sm text-gray-700 leading-relaxed">{user.bio}</p>
          </div>
        )}

        {/* Experience */}
        {completedTasks.length > 0 && (
          <div className="mb-8">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-3">Experience</h2>
            {completedTasks.map((task) => (
              <div key={task.id} className="mb-4">
                <p className="font-bold text-gray-900">{task.title}</p>
                <p className="text-xs text-gray-500 mb-1">{task.domain}</p>
                <p className="text-sm text-gray-700">{task.outcome}</p>
              </div>
            ))}
          </div>
        )}

        {/* Skills */}
        {allSkills.length > 0 && (
          <div className="mb-8">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-2">Skills</h2>
            <p className="text-sm text-gray-700">{allSkills.join(' • ')}</p>
          </div>
        )}

        {/* Education */}
        <div className="mb-8">
          <h2 className="text-sm font-bold uppercase tracking-wider mb-2">Education</h2>
          <p className="text-sm font-semibold">{user.branch}</p>
          <p className="text-xs text-gray-600">{user.year}</p>
        </div>

        {/* Certificates */}
        {certificates.length > 0 && (
          <div className="mb-8">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-3">Certifications</h2>
            {certificates.map((cert) => (
              <p key={cert.id} className="text-sm text-gray-700 mb-1">
                {cert.title} - {cert.issuer}
              </p>
            ))}
          </div>
        )}

        {/* Achievements */}
        {achievements.length > 0 && (
          <div className="mb-8">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-3">Achievements</h2>
            {achievements.map((ach) => (
              <p key={ach.id} className="text-sm text-gray-700 mb-1">• {ach.title}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function CreativeTemplate({ user, completedTasks, skills, certificates, achievements, socialLinks }: ResumeTemplateProps) {
  const resumeLinks = socialLinks.filter(link => link.includeInResume);
  const allSkills = skills.map(s => s.name);

  return (
    <div className="bg-gray-50 p-12" style={{ width: '210mm', minHeight: '297mm' }}>
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Sidebar */}
        <div className="grid grid-cols-3">
          <div className="col-span-1 bg-gradient-to-b from-purple-600 to-indigo-800 text-white p-6">
            <div className="mb-6">
              <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mb-4 mx-auto">
                <span className="text-4xl font-bold">{user.name.charAt(0)}</span>
              </div>
            </div>

            {/* Contact */}
            <div className="mb-6">
              <h3 className="text-sm font-bold uppercase tracking-wider mb-3 opacity-75">Contact</h3>
              <div className="space-y-2 text-sm">
                {user.email && <p className="break-words">{user.email}</p>}
                {user.phone && <p>{user.phone}</p>}
                {user.location && <p>{user.location}</p>}
              </div>
            </div>

            {/* Social */}
            {resumeLinks.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-bold uppercase tracking-wider mb-3 opacity-75">Social</h3>
                <div className="space-y-2">
                  {resumeLinks.map((link) => (
                    <div key={link.id} className="flex items-center gap-2 text-sm">
                      <SocialIcon platform={link.platform} />
                      <span className="capitalize">{link.platform}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills */}
            {allSkills.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-bold uppercase tracking-wider mb-3 opacity-75">Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {allSkills.map((skill, idx) => (
                    <span key={idx} className="bg-white/20 px-2 py-1 rounded text-xs">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider mb-3 opacity-75">Education</h3>
              <p className="text-sm font-semibold">{user.branch}</p>
              <p className="text-xs opacity-75">{user.year}</p>
            </div>
          </div>

          {/* Main Content */}
          <div className="col-span-2 p-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">{user.name}</h1>
            {user.headline && <p className="text-xl text-indigo-600 mb-6">{user.headline}</p>}

            {user.bio && (
              <div className="mb-8">
                <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="w-1 h-6 bg-indigo-600"></span>
                  About Me
                </h2>
                <p className="text-gray-700 leading-relaxed">{user.bio}</p>
              </div>
            )}

            {completedTasks.length > 0 && (
              <div className="mb-8">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-1 h-6 bg-indigo-600"></span>
                  Projects
                </h2>
                {completedTasks.map((task) => (
                  <div key={task.id} className="mb-4 pl-4 border-l-2 border-indigo-200">
                    <h3 className="font-bold text-gray-900">{task.title}</h3>
                    <p className="text-sm text-gray-600 mb-1">{task.domain}</p>
                    <p className="text-sm text-gray-700">{task.description}</p>
                  </div>
                ))}
              </div>
            )}

            {certificates.length > 0 && (
              <div className="mb-8">
                <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="w-1 h-6 bg-indigo-600"></span>
                  Certifications
                </h2>
                {certificates.map((cert) => (
                  <div key={cert.id} className="mb-2">
                    <p className="font-semibold text-gray-900">{cert.title}</p>
                    <p className="text-sm text-gray-600">{cert.issuer}</p>
                  </div>
                ))}
              </div>
            )}

            {achievements.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="w-1 h-6 bg-indigo-600"></span>
                  Achievements
                </h2>
                {achievements.map((ach) => (
                  <div key={ach.id} className="mb-2">
                    <p className="font-semibold text-gray-900">🏆 {ach.title}</p>
                    <p className="text-sm text-gray-700">{ach.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
