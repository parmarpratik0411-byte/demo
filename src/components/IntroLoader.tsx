import { BrandMonogram } from './BrandMonogram';

interface IntroLoaderProps {
  projectName: string;
  tagline: string;
  fadingOut: boolean;
}

export function IntroLoader({ projectName, tagline, fadingOut }: IntroLoaderProps) {
  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#060913] transition-opacity duration-500 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-live="polite"
      aria-label="Loading architectural experience"
    >
      <div className="flex flex-col items-center gap-6 px-6 text-center">
        <BrandMonogram className="w-12 h-12" />
        <div className="space-y-1.5">
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-[0.18em] text-[#F8FAFC] uppercase">
            {projectName}
          </h1>
          <p className="text-xs tracking-[0.26em] text-[#F5C77A]/80 uppercase">
            {tagline}
          </p>
        </div>
        <div className="w-48 h-[1.5px] bg-white/10 overflow-hidden">
          <div className="h-full w-full bg-gradient-to-r from-[#D4AF37] via-[#F5C77A] to-[#D4AF37] animate-loader-progress" />
        </div>
      </div>
    </div>
  );
}
