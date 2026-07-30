"use client";

import { personas } from "@/app/lib/personas";
import { Persona } from "@/types";
import clsx from "clsx";

interface PersonaSelectorProps {
  selected: Persona;
  onSelect: (persona: Persona) => void;
}

export function PersonaSelector({ selected, onSelect }: PersonaSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2 p-3 border-b border-gray-800">
      {personas.map((persona) => (
        <button
          key={persona.id}
          onClick={() => onSelect(persona)}
          className={clsx(
            "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
            selected.id === persona.id
              ? `${persona.color} text-white shadow-lg`
              : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200"
          )}
          title={persona.description}
        >
          <span>{persona.avatar}</span>
          <span className="hidden sm:inline">{persona.name}</span>
        </button>
      ))}
    </div>
  );
}
