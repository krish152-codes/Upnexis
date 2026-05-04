import { Task, Skill, Certificate, Achievement, User, SocialLink, CustomTemplateSettings } from '../context/AppContext';
import { Github, Linkedin, Twitter, Instagram, Globe } from 'lucide-react';

interface CustomResumeTemplateProps {
  user: User;
  completedTasks: Task[];
  skills: Skill[];
  certificates: Certificate[];
  achievements: Achievement[];
  socialLinks: SocialLink[];
  template: CustomTemplateSettings;
}

export function CustomResumeTemplate({
  user,
  completedTasks,
  skills,
  certificates,
  achievements,
  socialLinks,
  template,
}: CustomResumeTemplateProps) {
  const resumeSocialLinks = socialLinks.filter((link) => link.includeInResume);

  const getSocialIcon = (platform: string) => {
    switch (platform) {
      case 'github':
        return <Github className="w-4 h-4" />;
      case 'linkedin':
        return <Linkedin className="w-4 h-4" />;
      case 'twitter':
        return <Twitter className="w-4 h-4" />;
      case 'instagram':
        return <Instagram className="w-4 h-4" />;
      case 'portfolio':
      case 'other':
        return <Globe className="w-4 h-4" />;
      default:
        return <Globe className="w-4 h-4" />;
    }
  };

  const baseStyles: React.CSSProperties = {
    fontFamily: template.fontFamily,
    color: template.colors.text,
    fontSize: `${template.fontSize.body}px`,
  };

  const headingStyle: React.CSSProperties = {
    fontSize: `${template.fontSize.heading}px`,
    color: template.colors.primary,
    fontWeight: 'bold',
    marginBottom: '8px',
  };

  const sectionHeadingStyle: React.CSSProperties = {
    fontSize: `${template.fontSize.body + 3}px`,
    color: template.colors.secondary,
    fontWeight: 'bold',
    marginTop: '20px',
    marginBottom: '12px',
    borderBottom: `2px solid ${template.colors.secondary}`,
    paddingBottom: '4px',
  };

  if (template.layout === 'two-column') {
    return (
      <div
        className="bg-white p-8 shadow-lg"
        style={{ ...baseStyles, minHeight: '297mm', width: '100%' }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
          {/* Left Column */}
          <div>
            <h1 style={headingStyle}>{user.name}</h1>
            {user.headline && <p style={{ marginBottom: '12px', fontWeight: '500' }}>{user.headline}</p>}

            <div style={{ marginBottom: '20px', fontSize: `${template.fontSize.body - 1}px` }}>
              {user.email && <p>{user.email}</p>}
              {user.phone && <p>{user.phone}</p>}
              {user.location && <p>{user.location}</p>}
            </div>

            {resumeSocialLinks.length > 0 && template.sections.includes('social') && (
              <>
                <h3 style={sectionHeadingStyle}>Social Links</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {resumeSocialLinks.map((link) => (
                    <div key={link.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {getSocialIcon(link.platform)}
                      <span style={{ fontSize: `${template.fontSize.body - 1}px` }}>{link.platform}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {skills.length > 0 && template.sections.includes('skills') && (
              <>
                <h3 style={sectionHeadingStyle}>Skills</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {skills.map((skill) => (
                    <div key={skill.id}>
                      <p style={{ fontWeight: '500' }}>{skill.name}</p>
                      <p style={{ fontSize: `${template.fontSize.body - 1}px`, opacity: 0.7 }}>
                        {skill.proficiency}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Right Column */}
          <div>
            {user.bio && template.sections.includes('summary') && (
              <>
                <h3 style={sectionHeadingStyle}>Professional Summary</h3>
                <p style={{ lineHeight: '1.6', marginBottom: '16px' }}>{user.bio}</p>
              </>
            )}

            {completedTasks.length > 0 && template.sections.includes('projects') && (
              <>
                <h3 style={sectionHeadingStyle}>Projects & Experience</h3>
                {completedTasks.map((task) => (
                  <div key={task.id} style={{ marginBottom: '12px' }}>
                    <h4 style={{ fontWeight: 'bold', marginBottom: '4px' }}>{task.title}</h4>
                    <p style={{ marginBottom: '4px' }}>{task.outcome}</p>
                    {task.technologies && task.technologies.length > 0 && (
                      <p style={{ fontSize: `${template.fontSize.body - 1}px`, opacity: 0.7 }}>
                        Technologies: {task.technologies.join(', ')}
                      </p>
                    )}
                  </div>
                ))}
              </>
            )}

            {certificates.length > 0 && template.sections.includes('certificates') && (
              <>
                <h3 style={sectionHeadingStyle}>Certifications</h3>
                {certificates.map((cert) => (
                  <div key={cert.id} style={{ marginBottom: '8px' }}>
                    <p style={{ fontWeight: '500' }}>
                      {cert.title} - {cert.issuer}
                    </p>
                    <p style={{ fontSize: `${template.fontSize.body - 1}px`, opacity: 0.7 }}>
                      {new Date(cert.date).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </>
            )}

            {achievements.length > 0 && template.sections.includes('achievements') && (
              <>
                <h3 style={sectionHeadingStyle}>Achievements</h3>
                {achievements.map((achievement) => (
                  <div key={achievement.id} style={{ marginBottom: '8px' }}>
                    <p style={{ fontWeight: '500' }}>{achievement.title}</p>
                    <p style={{ fontSize: `${template.fontSize.body}px` }}>{achievement.description}</p>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Single Column Layout
  return (
    <div
      className="bg-white p-8 shadow-lg"
      style={{ ...baseStyles, minHeight: '297mm', width: '100%' }}
    >
      <h1 style={headingStyle}>{user.name}</h1>
      {user.headline && <p style={{ marginBottom: '12px', fontWeight: '500' }}>{user.headline}</p>}

      <div style={{ marginBottom: '20px', fontSize: `${template.fontSize.body}px` }}>
        {user.email && <span>{user.email}</span>}
        {user.phone && <span> | {user.phone}</span>}
        {user.location && <span> | {user.location}</span>}
      </div>

      {resumeSocialLinks.length > 0 && template.sections.includes('social') && (
        <>
          <h3 style={sectionHeadingStyle}>Social Links</h3>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginBottom: '16px' }}>
            {resumeSocialLinks.map((link) => (
              <div key={link.id} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {getSocialIcon(link.platform)}
                <span style={{ fontSize: `${template.fontSize.body}px` }}>
                  {link.platform}: {link.url}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {user.bio && template.sections.includes('summary') && (
        <>
          <h3 style={sectionHeadingStyle}>Professional Summary</h3>
          <p style={{ lineHeight: '1.6', marginBottom: '16px' }}>{user.bio}</p>
        </>
      )}

      {skills.length > 0 && template.sections.includes('skills') && (
        <>
          <h3 style={sectionHeadingStyle}>Skills</h3>
          <div style={{ marginBottom: '16px' }}>
            {skills.map((skill, index) => (
              <span key={skill.id}>
                {skill.name} ({skill.proficiency})
                {index < skills.length - 1 && ' • '}
              </span>
            ))}
          </div>
        </>
      )}

      {completedTasks.length > 0 && template.sections.includes('projects') && (
        <>
          <h3 style={sectionHeadingStyle}>Projects & Experience</h3>
          {completedTasks.map((task) => (
            <div key={task.id} style={{ marginBottom: '16px' }}>
              <h4 style={{ fontWeight: 'bold', marginBottom: '6px' }}>{task.title}</h4>
              <p style={{ marginBottom: '6px' }}>{task.outcome}</p>
              {task.technologies && task.technologies.length > 0 && (
                <p style={{ fontSize: `${template.fontSize.body - 1}px`, opacity: 0.7 }}>
                  Technologies: {task.technologies.join(', ')}
                </p>
              )}
            </div>
          ))}
        </>
      )}

      {certificates.length > 0 && template.sections.includes('certificates') && (
        <>
          <h3 style={sectionHeadingStyle}>Certifications</h3>
          {certificates.map((cert) => (
            <div key={cert.id} style={{ marginBottom: '12px' }}>
              <p style={{ fontWeight: '500' }}>
                {cert.title} - {cert.issuer}
              </p>
              <p style={{ fontSize: `${template.fontSize.body - 1}px`, opacity: 0.7 }}>
                {new Date(cert.date).toLocaleDateString()}
              </p>
            </div>
          ))}
        </>
      )}

      {achievements.length > 0 && template.sections.includes('achievements') && (
        <>
          <h3 style={sectionHeadingStyle}>Achievements</h3>
          {achievements.map((achievement) => (
            <div key={achievement.id} style={{ marginBottom: '12px' }}>
              <p style={{ fontWeight: '500' }}>{achievement.title}</p>
              <p style={{ fontSize: `${template.fontSize.body}px` }}>{achievement.description}</p>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
