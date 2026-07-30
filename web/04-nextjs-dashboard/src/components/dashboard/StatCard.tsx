interface StatCardProps {
  label: string;
  value: string;
  growth: number;
  icon: string;
  color: "blue" | "green" | "purple" | "orange";
  description?: string;
}

const COLOR_MAP = {
  blue: {
    bg: "bg-blue-50",
    iconBg: "bg-blue-100",
    iconText: "text-blue-600",
  },
  green: {
    bg: "bg-green-50",
    iconBg: "bg-green-100",
    iconText: "text-green-600",
  },
  purple: {
    bg: "bg-purple-50",
    iconBg: "bg-purple-100",
    iconText: "text-purple-600",
  },
  orange: {
    bg: "bg-orange-50",
    iconBg: "bg-orange-100",
    iconText: "text-orange-600",
  },
};

export function StatCard({
  label,
  value,
  growth,
  icon,
  color,
  description,
}: StatCardProps) {
  const colors = COLOR_MAP[color];
  const isPositive = growth >= 0;

  return (
    <div
      className={`rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md`}
    >
      <div className="flex items-start justify-between">
        {/* Icon */}
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${colors.iconBg}`}
        >
          {icon}
        </div>

        {/* Growth badge */}
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
            isPositive
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-600"
          }`}
        >
          {isPositive ? "↑" : "↓"} {Math.abs(growth)}%
        </span>
      </div>

      {/* Value */}
      <div className="mt-4">
        <p className="text-2xl font-bold tracking-tight text-gray-900">
          {value}
        </p>
        <p className="mt-1 text-sm text-gray-500">{label}</p>
      </div>

      {/* Description */}
      {description && (
        <p className="mt-3 border-t border-gray-100 pt-3 text-xs text-gray-400">
          {description}
        </p>
      )}
    </div>
  );
}
