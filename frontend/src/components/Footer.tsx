import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white mt-20">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-slate-100">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-display font-bold text-slate-900 text-base">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9.5" stroke="#1D4ED8" strokeWidth="2.2" />
                <path
                  d="M12 6.5A5.5 5.5 0 1 1 6.5 12"
                  stroke="#1E3A8A"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle cx="12" cy="12" r="2" fill="#2563EB" />
              </svg>
              <span>SkillCircle</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xs">
              Structured, free learning roadmaps for students building careers in software engineering, data, cloud, and security.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Navigate</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/" className="hover:text-[#1D4ED8] transition-colors">
                  Explore Roles
                </Link>
              </li>
              <li>
                <Link to="/roadmap" className="hover:text-[#1D4ED8] transition-colors">
                  Active Roadmap
                </Link>
              </li>
              <li>
                <Link to="/resources" className="hover:text-[#1D4ED8] transition-colors">
                  Free Resources
                </Link>
              </li>
              <li>
                <Link to="/saved" className="hover:text-[#1D4ED8] transition-colors">
                  Saved Library
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#1D4ED8] transition-colors">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Learning Sources</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <a
                  href="https://www.youtube.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1D4ED8] transition-colors"
                >
                  YouTube
                </a>
              </li>
              <li>
                <a
                  href="https://www.freecodecamp.org/learn/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1D4ED8] transition-colors"
                >
                  freeCodeCamp
                </a>
              </li>
              <li>
                <a
                  href="https://nptel.ac.in/courses"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1D4ED8] transition-colors"
                >
                  NPTEL
                </a>
              </li>
              <li>
                <a
                  href="https://developer.mozilla.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1D4ED8] transition-colors"
                >
                  Official Documentation
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} SkillCircle. Free education pathways for students.</p>
          <p>Connected via REST API to Java Spring Boot backend.</p>
        </div>
      </div>
    </footer>
  );
}
