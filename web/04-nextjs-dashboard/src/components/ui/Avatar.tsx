interface AvatarProps {
  initials: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_MAP = {
  sm: "h-7 w-7 text-xs",
  md: "h-9 w-9 text-sm",
  lg: "h-11 w-11 text-base",
};

// Generate a consistent color from initials
function getColorFromInitials(initials: string): string {
  const colors = [
    "bg-blue-500",
    "bg-green-500",
    "bg-purple-500",
    "bg-orange-500",
    "bg-pink-500",
    "bg-teal-500",
    "bg-indigo-500",
    "bg-cyan-500",
  ];
  const index =
    initials.split("").reduce((sum, c) => sum + c.charCodeAt(0), 0) %
    colors.length;
  return colors[index];
}

export function Avatar({ initials, size = "md" }: AvatarProps) {
  const color = getColorFromInitials(initials);
  return (
    <div
      className={`flex flex-shrink-0 items-center justify-center rounded-full font-semibold text-white ${SIZE_MAP[size]} ${color}`}
    >
      {initials}
    </div>
  );
}
