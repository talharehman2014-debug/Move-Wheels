export const MOVE_WHEELS_LOGO_URL =
  '/assets/aistudio/Gemini_Generated_Image_co6nxoco6nxoco6n_2ce87a1e.jpg';

export function BrandLogo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 select-none">
      <img
        src={MOVE_WHEELS_LOGO_URL}
        alt="MoveWheels"
        className={
          light
            ? 'h-16 w-16 rounded-xl object-contain bg-white p-1 shrink-0 shadow-sm'
            : 'h-14 w-14 sm:h-16 sm:w-16 rounded-xl object-contain bg-white border border-slate-200 p-0.5 shrink-0 shadow-2xs'
        }
      />
      <span
        className={`font-display text-xl sm:text-2xl font-bold tracking-tight whitespace-nowrap shrink-0 ${
          light ? 'text-white' : 'text-[#0B192C]'
        }`}
      >
        Move <span className="text-[#EA580C]">Wheels</span>
      </span>
    </span>
  );
}
