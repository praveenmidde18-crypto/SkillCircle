import { ReactNode, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { HERO_IMAGE } from "../../data/curatedRoadmaps";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  panelTitle: string;
  panelDescription: string;
  children: ReactNode;
  footer?: ReactNode;
}

export default function AuthLayout({
  title,
  subtitle,
  panelTitle,
  panelDescription,
  children,
  footer,
}: AuthLayoutProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <main className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8 sm:py-12">
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1D4ED8] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Explore</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {/* Left Editorial Blue & White Visual Column */}
        <aside className="hidden lg:flex lg:col-span-5 relative flex-col justify-between bg-[#1E3A8A] overflow-hidden min-h-[540px]">
          {!imageFailed ? (
            <img
              src={HERO_IMAGE}
              alt="Student studying software engineering on a laptop"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#1E3A8A] via-[#1D4ED8] to-[#0F172A] flex items-center justify-center">
              <Compass className="w-20 h-20 text-white/20" strokeWidth={1.2} />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/95 via-[#1E3A8A]/70 to-[#1E3A8A]/50" />

          <div className="relative z-10 p-8">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-lg font-display font-bold tracking-tight text-white"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9.5" stroke="#BFDBFE" strokeWidth="2.2" />
                <path
                  d="M12 6.5A5.5 5.5 0 1 1 6.5 12"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle cx="12" cy="12" r="2" fill="#93C5FD" />
              </svg>
              <span>SkillCircle</span>
            </Link>
          </div>

          <div className="relative z-10 p-8 space-y-5">
            <h2 className="font-display text-2xl font-bold text-white leading-snug text-balance">
              {panelTitle}
            </h2>
            <p className="text-sm text-blue-100 leading-relaxed max-w-sm">
              {panelDescription}
            </p>
            <div className="pt-4 border-t border-white/15 flex items-center gap-x-2 text-xs text-blue-100/90">
              <span>YouTube</span>
              <span aria-hidden="true">·</span>
              <span>freeCodeCamp</span>
              <span aria-hidden="true">·</span>
              <span>NPTEL</span>
              <span aria-hidden="true">·</span>
              <span>Official Docs</span>
            </div>
          </div>
        </aside>

        {/* Right Form Column */}
        <section className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="w-full max-w-md mx-auto">
            <div className="mb-7">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {title}
              </h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {subtitle}
              </p>
            </div>

            {children}

            {footer && (
              <div className="mt-7 pt-6 border-t border-slate-100 text-sm text-slate-600 text-center">
                {footer}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
