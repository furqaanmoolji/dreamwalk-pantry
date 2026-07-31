import { useTheme } from '../../context/ThemeContext';

/** §4 — Two-line Dreamwalk Pantry brand mark. */
export function BrandMark() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div className="flex flex-col justify-center">
      <span
        className={`text-[10px] font-medium tracking-widest uppercase leading-none ${
          isDark ? 'text-white/40' : 'text-slate-400'
        }`}
      >
        Dreamwalk
      </span>
      <span className="text-2xl font-bold tracking-tight leading-tight -mt-px theme-text-primary">
        Pantry
      </span>
    </div>
  );
}

export default BrandMark;
