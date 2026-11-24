import Link from "next/link";

interface ProgramCardProps {
  icon: string;
  name: string;
  description: string;
  timings: string;
  isNew?: boolean;
}

export default function ProgramCard({
  icon,
  name,
  description,
  timings,
  isNew,
}: ProgramCardProps) {
  return (
    <div className="bg-gray-900 rounded-xl p-6 hover:-translate-y-1 transition-transform duration-300 flex flex-col">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-3xl" aria-hidden="true">
          {icon}
        </span>
        <div className="flex items-center gap-2">
          <h3 className="text-white font-bold text-xl font-barlow">{name}</h3>
          {isNew && (
            <span className="bg-accentYellow text-black text-xs font-bold px-2 py-0.5 rounded">
              NEW
            </span>
          )}
        </div>
      </div>
      <p className="text-gray-400 text-sm mb-4 flex-grow">{description}</p>
      <div className="text-primary text-sm font-medium mb-5">{timings}</div>
      <Link
        href="/book-trial"
        className="bg-primary text-white text-center px-4 py-2 rounded font-semibold text-sm hover:bg-blue-600 transition-colors"
      >
        Book a Trial
      </Link>
    </div>
  );
}
