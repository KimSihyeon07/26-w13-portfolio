import { useEffect, useMemo, useRef, useState } from 'react';
import { profile, projects } from './data/projects';

function getScreenshotSrc(image) {
  if (!image || typeof image !== 'string') return '';
  const trimmed = image.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('./')
  ) {
    return trimmed;
  }
  const cleaned = trimmed.replace(/^\/+/, '');
  return cleaned.startsWith('screenshots/')
    ? `./${cleaned}`
    : `./screenshots/${cleaned}`;
}

export default function App() {
  const [selectedTool, setSelectedTool] = useState('전체');
  const [activeProject, setActiveProject] = useState(null);
  const dialogRef = useRef(null);

  const safeProfile = profile || {
    name: '김시현',
    role: '사이버보안과 · 웹콘텐츠 제작 포트폴리오',
    bio: '한 학기 동안 만든 웹 결과물 11개를 모은 포트폴리오입니다.',
  };

  const safeProjects = Array.isArray(projects) ? projects : [];

  const toolFilters = useMemo(() => {
    const set = new Set();
    safeProjects.forEach((item) => {
      if (Array.isArray(item.tools)) {
        item.tools.forEach((tool) => {
          if (tool) set.add(tool);
        });
      }
    });
    return ['전체', ...Array.from(set)];
  }, [safeProjects]);

  const visibleProjects = useMemo(() => {
    if (selectedTool === '전체') return safeProjects;
    return safeProjects.filter(
      (item) => Array.isArray(item.tools) && item.tools.includes(selectedTool)
    );
  }, [safeProjects, selectedTool]);

  const deployedCount = useMemo(
    () =>
      safeProjects.filter((item) => Boolean(item.url && String(item.url).trim()))
        .length,
    [safeProjects]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeProject) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open && typeof dialog.close === 'function') {
      dialog.close();
    }
  }, [activeProject]);

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      setActiveProject(null);
    }
  };

  const activeImgSrc = activeProject ? getScreenshotSrc(activeProject.image) : '';

  return (
    <div className="portfolio-page">
      <a href="#projects" className="skip-link">
        결과물 목록으로 바로 이동
      </a>

      <header className="hero">
        <div className="container">
          <p className="hero-badge">13주차 포트폴리오 · 26-w13-portfolio</p>
          <h1 className="hero-title">{safeProfile.name}</h1>
          <p className="hero-role">{safeProfile.role}</p>
          <p className="hero-bio">{safeProfile.bio}</p>

          <dl className="hero-stats" aria-label="결과물 요약">
            <div className="stat-card">
              <dt>전체 결과물</dt>
              <dd>{safeProjects.length}개</dd>
            </div>
            <div className="stat-card">
              <dt>배포 링크</dt>
              <dd>{deployedCount}개</dd>
            </div>
            <div className="stat-card">
              <dt>주차 범위</dt>
              <dd>4주차 ~ 12주차</dd>
            </div>
          </dl>
        </div>
      </header>

      <main id="projects" className="container main-section" tabIndex={-1}>
        <div className="toolbar">
          <div>
            <h2>결과물 11선</h2>
            <p className="toolbar-desc">
              카드를 눌러 자세한 배운 점을 보거나 배포·저장소 링크로 이동하세요.
            </p>
          </div>

          <div className="filter-list" role="group" aria-label="도구 필터">
            {toolFilters.map((tool) => (
              <button
                key={tool}
                type="button"
                className={`filter-chip ${selectedTool === tool ? 'is-active' : ''}`}
                aria-pressed={selectedTool === tool}
                onClick={() => setSelectedTool(tool)}
              >
                {tool}
              </button>
            ))}
          </div>
        </div>

        <div className="card-grid">
          {visibleProjects.map((project, idx) => {
            const hasUrl = Boolean(project.url && String(project.url).trim());
            const hasCode = Boolean(project.code && String(project.code).trim());
            const imgSrc = getScreenshotSrc(project.image);

            return (
              <article
                key={project.repo || `${project.title}-${idx}`}
                className="project-card"
              >
                <div className="card-thumb">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={`${project.title} 실행 화면`}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="thumb-fallback" aria-hidden="true">
                      <span>{project.week ? `${project.week}주차` : 'PROJECT'}</span>
                    </div>
                  )}
                  {project.week && <span className="week-pill">{project.week}주차</span>}
                </div>

                <div className="card-content">
                  <div className="card-heading">
                    <h3 className="card-title">{project.title}</h3>
                    {project.repo && <span className="repo-label">{project.repo}</span>}
                  </div>

                  <p className="card-summary">{project.summary}</p>
                  <p className="card-learned">
                    <span>배운 점</span>
                    {project.learned}
                  </p>

                  {Array.isArray(project.tools) && project.tools.length > 0 && (
                    <ul className="tool-tags" aria-label="사용 도구">
                      {project.tools.map((tool) => (
                        <li key={tool}>{tool}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="card-footer">
                  {hasUrl ? (
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="action-btn action-primary"
                    >
                      배포 보기
                    </a>
                  ) : (
                    <span className="action-btn action-disabled" aria-disabled="true">
                      준비 중
                    </span>
                  )}

                  {hasCode && (
                    <a
                      href={project.code}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="action-btn action-secondary"
                    >
                      코드
                    </a>
                  )}

                  <button
                    type="button"
                    className="action-btn action-ghost"
                    onClick={() => setActiveProject(project)}
                  >
                    상세
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      <dialog
        ref={dialogRef}
        className="detail-dialog"
        aria-labelledby="detail-dialog-title"
        onClick={handleBackdropClick}
        onCancel={(e) => {
          e.preventDefault();
          setActiveProject(null);
        }}
      >
        {activeProject && (
          <div className="dialog-body">
            <div className="dialog-top">
              <div>
                <span className="week-pill">
                  {activeProject.week}주차 · {activeProject.repo}
                </span>
                <h2 id="detail-dialog-title">{activeProject.title}</h2>
              </div>
              <button
                type="button"
                className="dialog-close"
                aria-label="상세 창 닫기"
                onClick={() => setActiveProject(null)}
              >
                ✕
              </button>
            </div>

            {activeImgSrc && (
              <div className="dialog-preview">
                <img
                  src={activeImgSrc}
                  alt={`${activeProject.title} 상세 미리보기`}
                />
              </div>
            )}

            <p className="dialog-summary">{activeProject.summary}</p>

            <div className="dialog-note">
              <h3>배운 점</h3>
              <p>{activeProject.learned}</p>
            </div>

            <div className="dialog-actions">
              {activeProject.url && String(activeProject.url).trim() ? (
                <a
                  href={activeProject.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="action-btn action-primary"
                >
                  배포 사이트 열기
                </a>
              ) : (
                <span className="action-btn action-disabled" aria-disabled="true">
                  준비 중
                </span>
              )}

              {activeProject.code && String(activeProject.code).trim() && (
                <a
                  href={activeProject.code}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="action-btn action-secondary"
                >
                  GitHub 저장소
                </a>
              )}
            </div>
          </div>
        )}
      </dialog>

      <footer className="site-footer">
        <div className="container">
          <p>
            {safeProfile.name} · {safeProfile.role}
          </p>
        </div>
      </footer>
    </div>
  );
}