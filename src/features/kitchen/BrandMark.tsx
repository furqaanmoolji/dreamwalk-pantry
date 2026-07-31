/** §4 — Editorial Dreamwalk Pantry masthead. */
export function BrandMark() {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] font-semibold tracking-[0.22em] uppercase leading-none text-[rgba(27,39,66,0.55)]">
        Dreamwalk
      </span>
      <span className="mt-1 flex items-center gap-1.5 font-display text-3xl font-semibold tracking-tight leading-none text-[#1b2742]">
        Pantry
        <span className="inline-block w-2 h-2 rounded-full bg-[#ff0a5f]" aria-hidden="true" />
      </span>
      <p className="mt-2 text-sm text-[rgba(27,39,66,0.55)]">What&apos;s running low?</p>
    </div>
  );
}

export default BrandMark;
