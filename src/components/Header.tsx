import { Trees, FileText, Globe } from "lucide-react";
import { LANGUAGES, LanguageCode, getTranslation } from "../translations";

interface HeaderProps {
  currentLang: LanguageCode;
  onLangChange: (lang: LanguageCode) => void;
}

export default function Header({ currentLang, onLangChange }: HeaderProps) {
  const t = (key: string) => getTranslation(currentLang, key);

  return (
    <header className="bg-slate-900 text-white shadow-sm border-b-4 border-green-700">
      <div className="max-w-7xl mx-auto px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Brand & Identity */}
          <div className="flex items-center gap-3">
            <div className="bg-green-700 p-2.5 rounded-xl shadow-md text-white flex items-center justify-center">
              <Trees className="h-8 w-8 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-slate-800 text-green-400 text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-slate-700">
                  {t("portal_gouvernemental")}
                </span>
                <span className="bg-amber-500/20 text-amber-300 text-xs font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                  {t("mg_consulting")}
                </span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight font-sans mt-0.5 flex items-center gap-2">
                CarbonEval <span className="font-light text-green-500">National</span>
              </h1>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                {t("subtagline")}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            {/* Language Selector */}
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-2.5 flex items-center gap-2 shrink-0">
              <Globe className="h-4 w-4 text-green-400" />
              <select
                value={currentLang}
                onChange={(e) => onLangChange(e.target.value as LanguageCode)}
                className="bg-transparent text-xs font-bold text-slate-100 focus:outline-none cursor-pointer pr-1"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-slate-900 text-slate-100">
                    {l.flag} {l.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Context Banner - M&G Consulting */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 max-w-sm">
              <div className="flex items-start gap-2.5">
                <FileText className="h-5 w-5 text-green-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-green-300">
                    {t("mg_consulting")}
                  </p>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                    {t("tagline")}
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
}

