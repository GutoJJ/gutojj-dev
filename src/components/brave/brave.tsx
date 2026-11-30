import { Square, X, Mail, Download, ExternalLink, Briefcase, Code2, GraduationCap, Award, Sparkles, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { NeatCanvas } from '../gradient/neatGradient';
import { useWindowFrame } from '../generic_window/useWindowFrame';
import './brave.css';
import cvPdf from '../../assets/cv_augusto_jung.pdf';
import cvPdfEn from '../../assets/Augusto Jung - Resume.pdf';
import { useI18n } from '../../i18n/useI18n';
import type { Dictionary } from '../../i18n/pt';

// Text that depends on the language lives in `src/i18n` (`resume` section).
// What is below is language-neutral (names, dates, technologies, links); each
// item has an `id` that points to its text in the dictionary.
type ResumeText = Dictionary['resume'];

const CONTACT = {
    email: 'gutojung12@hotmail.com',
    phone: '(51) 99275-3047',
    linkedin: 'linkedin.com/in/gutojj',
    github: 'github.com/gutojj',
};

const EXPERIENCES: Array<{
    id: keyof ResumeText['experiences'];
    company: string;
    period: string;
    tags: string[];
}> = [
    {
        id: 'kxc',
        company: 'KXC Tecnologia',
        period: '05/2025 — 04/2026',
        tags: ['TypeScript', 'Node.js', 'AWS ECS', 'AWS EC2', 'AWS RDS', 'AWS S3', 'REST APIs'],
    },
    {
        id: 'allinsys',
        company: 'Allinsys',
        period: '01/2024 — 04/2025',
        tags: ['Node.js', 'TypeScript', 'REST API', 'Google Translate API', 'Gemini API', 'SQL'],
    },
];

const PROJECTS: Array<{
    id: keyof ResumeText['projects'];
    period: string;
    tags: string[];
    githubUrl: string;
    hasAction: boolean;
}> = [
    {
        id: 'cortex',
        period: '2026',
        tags: ['Node.js', 'Express', 'Gemini API'],
        githubUrl: `https://${CONTACT.github}/genai-chat-api`,
        hasAction: true,
    },
    {
        id: 'upcoming',
        period: '2026',
        tags: ['Next.js', 'Node.js', 'Express', 'Gemini API'],
        githubUrl: `https://${CONTACT.github}`,
        hasAction: false,
    },
];

const getSkillGroups = (skills: ResumeText['skills']) => [
    { label: skills.backend, items: ['Node.js', 'TypeScript', 'Java', 'Spring Boot', 'REST APIs', skills.microservices, 'Express', 'NestJS'] },
    { label: skills.cloud, items: ['AWS (ECS, EC2, RDS, S3)', 'PostgreSQL', 'MySQL', 'Redis', 'Docker', 'Git', 'GitHub', 'Gemini API'] },
    { label: skills.frontend, items: ['React.js', 'Next.js', 'HTML5', 'CSS3', 'SASS', 'Tailwind CSS', 'Postman', 'Linux / Bash'] },
];

const EDUCATION: Array<{ id: keyof ResumeText['education']; period: string }> = [
    { id: 'technical', period: '2022 — 2024' },
    { id: 'devTheDevs', period: '2021 — 2022' },
];

const CERTIFICATIONS = [
    {
        title: 'AWS Certified Cloud Practitioner (CLF-C02)',
        issuer: 'Amazon Web Services (AWS)',
        year: '2025',
        url: 'https://www.credly.com/badges/be2f9607-f08b-4dbd-a2c2-e54e2ee00f9e',
    },
];

const HERO_COLORS = [
    { color: '#1A1C30', enabled: true },
    { color: '#2A3A45', enabled: true },
    { color: '#46675B', enabled: true },
    { color: '#002027', enabled: true },
    { color: '#242438', enabled: true },
    { color: '#1e9a54', enabled: false },
];

interface BraveResumeBrowserProps {
    onClose?: () => void;
    onMaximizeChange?: (isMaximized: boolean) => void;
    onOpenCortex?: () => void;
}

function GitHubIcon({ size }: { size: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
        </svg>
    );
}

function TagList({ tags, className = '' }: { tags: string[]; className?: string }) {
    return (
        <div className="tag-list">
            {tags.map((tag) => (
                <span key={tag} className={`tag-modern ${className}`}>{tag}</span>
            ))}
        </div>
    );
}

interface FadeInProps {
    delay: number;
    duration?: number;
    y?: number;
}

const fadeIn = ({ delay, duration = 0.8, y = 20 }: FadeInProps) => ({
    initial: { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration, delay },
});

interface BentoCardProps {
    size: 'large' | 'medium' | 'small';
    icon: LucideIcon;
    title: string;
    delay?: number;
    children: ReactNode;
}

function BentoCard({ size, icon: Icon, title, delay = 0, children }: BentoCardProps) {
    return (
        <motion.section
            className={`bento-card bento-${size}`}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay }}
        >
            <div className="bento-header">
                <Icon className="bento-icon" size={24} />
                <h2 className="bento-title">{title}</h2>
            </div>
            {children}
        </motion.section>
    );
}

function BraveResumeBrowser({ onClose, onMaximizeChange, onOpenCortex }: BraveResumeBrowserProps) {
    const { t, lang } = useI18n();
    const text = t.resume;
    const { frameRef, frameClass, frameStyle, titlebarProps, isMaximized, toggleMaximize } =
        useWindowFrame({ onMaximizeChange });

    return (
        <div
            ref={frameRef}
            className={`brave-window ${frameClass}`}
            style={frameStyle}
        >
            {/* Faixa de aba — área de arrasto */}
            <div className="brave-tabbar" {...titlebarProps}>
                <div className="brave-tab">
                    <span className="brave-tab-dot" />
                    <span className="brave-tab-title">{text.tabTitle}</span>
                    <span className="brave-tab-close"><X size={11} strokeWidth={2.4} /></span>
                </div>
                <div className="brave-winctrls">
                    <button
                        type="button"
                        className="brave-winbtn brave-winbtn-max"
                        aria-label={isMaximized ? t.window.restore : t.window.fullscreen}
                        onClick={toggleMaximize}
                    >
                        <Square size={13} strokeWidth={2.2} />
                    </button>
                    <button
                        type="button"
                        className="brave-winbtn brave-winbtn-close"
                        aria-label={t.window.close}
                        onClick={onClose}
                    >
                        <X size={13} strokeWidth={2.6} />
                    </button>
                </div>
            </div>

            {/* Barra de ferramentas / endereço */}
            <div className="brave-toolbar">
                <div className="brave-navbtns">
                    <span className="brave-navbtn">‹</span>
                    <span className="brave-navbtn">›</span>
                    <span className="brave-navbtn">⟳</span>
                </div>
                <div className="brave-address">
                    <span className="brave-shield" aria-hidden="true" />
                    <span className="brave-url">{text.address}</span>
                </div>
            </div>

            {/* Viewport — o "site" em si */}
            <div className="brave-viewport">
                <div className="portfolio-modern">

                    {/* Hero Section com Neat Gradient */}
                    <section className="hero-modern">
                        <div className="hero-gradient-wrapper">
                            <NeatCanvas className="hero-gradient-canvas" colors={HERO_COLORS} />
                        </div>

                        <div className="hero-content-modern">
                            <motion.div
                                className="hero-badge"
                                {...fadeIn({ delay: 0, duration: 0.6 })}
                            >
                                <span className="pulse-dot" />
                                {text.available}
                            </motion.div>

                            <motion.h1
                                className="hero-title-modern"
                                {...fadeIn({ delay: 0.2, y: 30 })}
                            >
                                Augusto Jung
                            </motion.h1>

                            <motion.p
                                className="hero-subtitle-modern"
                                {...fadeIn({ delay: 0.4 })}
                            >
                                {text.role}
                            </motion.p>

                            <motion.p
                                className="hero-description-modern"
                                {...fadeIn({ delay: 0.6 })}
                            >
                                {text.summary}
                            </motion.p>

                            <motion.div
                                className="hero-actions"
                                {...fadeIn({ delay: 0.8 })}
                            >
                                <a href={`mailto:${CONTACT.email}`} className="btn-primary">
                                    <Mail size={18} color="#0a0e14" strokeWidth={2.5} />
                                    {text.contactMe}
                                </a>
                                <a href={`https://${CONTACT.github}`} target="_blank" rel="noreferrer" className="btn-secondary">
                                    <GitHubIcon size={18} />
                                    GitHub
                                </a>
                                <a href={`https://${CONTACT.linkedin}`} target="_blank" rel="noreferrer" className="btn-secondary">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                                        <rect x="2" y="9" width="4" height="12" />
                                        <circle cx="4" cy="4" r="2" />
                                    </svg>
                                    LinkedIn
                                </a>
                                <a download={text.cvFileName} href={lang === 'en' ? cvPdfEn : cvPdf} className="btn-secondary">
                                    <Download size={18} />
                                    CV
                                </a>
                            </motion.div>
                        </div>
                    </section>

                    {/* Bento Grid Layout */}
                    <div className="bento-container">

                        {/* Experiência */}
                        <BentoCard size="large" icon={Briefcase} title={text.experienceTitle}>
                            <div className="timeline">
                                {EXPERIENCES.map((exp, i) => (
                                    <motion.div
                                        key={exp.company}
                                        className="timeline-item"
                                        initial={{ opacity: 0, x: -20 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.5, delay: i * 0.1 }}
                                    >
                                        <div className="timeline-marker" />
                                        <div className="timeline-content">
                                            <div className="timeline-header">
                                                <h3 className="timeline-company">{exp.company}</h3>
                                                <span className="timeline-period">{exp.period}</span>
                                            </div>
                                            <p className="timeline-role">{text.experiences[exp.id].role}</p>
                                            <p className="timeline-desc">{text.experiences[exp.id].description}</p>
                                            <TagList tags={exp.tags} />
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </BentoCard>

                        {/* Projetos */}
                        <BentoCard size="medium" icon={Sparkles} title={text.projectsTitle} delay={0.1}>
                            <div className="projects-scroll">
                                {PROJECTS.map((project) => (
                                    <div key={project.id} className="project-card-modern">
                                        <h3 className="project-title-modern">{text.projects[project.id].title}</h3>
                                        <p className="project-desc-modern">{text.projects[project.id].description}</p>
                                        <TagList tags={project.tags} />
                                        <div className="project-actions">
                                            <a href={project.githubUrl} target="_blank" rel="noreferrer" className="project-link">
                                                <GitHubIcon size={16} />
                                                GitHub
                                            </a>
                                            {project.hasAction && (
                                                <button onClick={() => onOpenCortex?.()} className="project-link project-link-primary">
                                                    <ExternalLink size={16} />
                                                    {text.projects.cortex.actionLabel}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </BentoCard>

                        {/* Skills */}
                        <BentoCard size="medium" icon={Code2} title={text.stackTitle} delay={0.2}>
                            <div className="skills-modern">
                                {getSkillGroups(text.skills).map((group, i) => (
                                    <motion.div
                                        key={group.label}
                                        className="skill-group-modern"
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.4, delay: i * 0.1 }}
                                    >
                                        <h3 className="skill-label-modern">{group.label}</h3>
                                        <TagList tags={group.items} className="tag-outline" />
                                    </motion.div>
                                ))}
                            </div>
                        </BentoCard>

                        {/* Educação */}
                        <BentoCard size="small" icon={GraduationCap} title={text.educationTitle} delay={0.3}>
                            <div className="education-list">
                                {EDUCATION.map((edu) => (
                                    <div key={edu.id} className="education-item">
                                        <p className="education-title">{text.education[edu.id].title}</p>
                                        <p className="education-place">{text.education[edu.id].place}</p>
                                        <p className="education-period">{edu.period}</p>
                                    </div>
                                ))}
                            </div>
                        </BentoCard>

                        {/* Certificações */}
                        <BentoCard size="small" icon={Award} title={text.certificationsTitle} delay={0.4}>
                            {CERTIFICATIONS.map((cert) => (
                                <a key={cert.title} href={cert.url} target="_blank" rel="noreferrer" className="cert-modern">
                                    <div className="cert-badge-modern">✓</div>
                                    <div>
                                        <p className="cert-title-modern">{cert.title}</p>
                                        <p className="cert-meta-modern">{cert.issuer} · {cert.year}</p>
                                    </div>
                                </a>
                            ))}
                        </BentoCard>

                    </div>

                    {/* Footer Minimal */}
                    <footer className="footer-modern">
                        <p>{text.footer}</p>
                        <div className="footer-links">
                            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                            <span>·</span>
                            <span>{CONTACT.phone}</span>
                        </div>
                    </footer>

                </div>
            </div>
        </div>
    );
}

export default BraveResumeBrowser;
