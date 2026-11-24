interface FeatureCardProps {
  icon: string;
  heading: string;
  description: string;
}

export default function FeatureCard({ icon, heading, description }: FeatureCardProps) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="text-3xl mb-4" aria-hidden="true">
        {icon}
      </div>
      <h3 className="text-textDark font-bold text-lg mb-2 font-barlow">{heading}</h3>
      <p className="text-gray-600 text-sm leading-relaxed">{description}</p>
    </div>
  );
}
