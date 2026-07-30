import type { ActivityItem } from "@/types";

interface ActivityFeedProps {
  items: ActivityItem[];
}

export function ActivityFeed({ items }: ActivityFeedProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-gray-200 px-5 py-4">
        <h2 className="font-semibold text-gray-900">Aktivitas Terbaru</h2>
      </div>

      {/* Feed */}
      <ul className="divide-y divide-gray-100 px-5">
        {items.map((item, index) => (
          <li key={item.id} className="flex items-start gap-3 py-3.5">
            {/* Icon with connector line */}
            <div className="relative flex flex-col items-center">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gray-50 text-sm">
                {item.icon}
              </div>
              {index < items.length - 1 && (
                <div className="mt-1 h-full w-px bg-gray-100" />
              )}
            </div>

            {/* Content */}
            <div className="min-w-0 flex-1 pb-1">
              <p className="text-sm text-gray-700 leading-snug">
                {item.message}
              </p>
              <p className="mt-1 text-xs text-gray-400">{item.time}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
