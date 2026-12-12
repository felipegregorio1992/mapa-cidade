'use client';

import {
  Waves,
  Palette,
  Landmark,
  TreePine,
  UtensilsCrossed,
  Church,
  Dumbbell,
  GraduationCap,
  CalendarDays,
  LayoutGrid,
} from 'lucide-react';
import { Category } from '@/types';
import { useStore } from '@/store/useStore';
import { categoryLabels, categoryColors } from '@/data/spots';

const categoryIcons: Record<string, React.ReactNode> = {
  all: <LayoutGrid className="w-4 h-4" />,
  praia: <Waves className="w-4 h-4" />,
  cultural: <Palette className="w-4 h-4" />,
  historico: <Landmark className="w-4 h-4" />,
  ecologico: <TreePine className="w-4 h-4" />,
  gastronomico: <UtensilsCrossed className="w-4 h-4" />,
  religioso: <Church className="w-4 h-4" />,
  esportivo: <Dumbbell className="w-4 h-4" />,
  educacional: <GraduationCap className="w-4 h-4" />,
  eventos: <CalendarDays className="w-4 h-4" />,
};

export default function CategoryFilter() {
  const { selectedCategory, setSelectedCategory } = useStore();

  const categories: (Category | 'all')[] = [
    'all',
    'praia',
    'cultural',
    'historico',
    'ecologico',
    'gastronomico',
    'religioso',
    'esportivo',
    'educacional',
    'eventos',
  ];

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      {categories.map((cat) => {
        const isActive = selectedCategory === cat;
        const color = cat === 'all' ? '#0d9488' : categoryColors[cat];

        return (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            style={
              isActive
                ? {
                    backgroundColor: color,
                    borderColor: color,
                    boxShadow: `0 4px 12px ${color}55`,
                  }
                : {
                    borderColor: `${color}55`,
                  }
            }
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 border ${
              isActive ? 'text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            {/* Color dot for inactive state */}
            {!isActive && cat !== 'all' && (
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: color }}
              />
            )}
            <span
              style={isActive ? { color: 'white' } : { color }}
            >
              {categoryIcons[cat]}
            </span>
            <span>{cat === 'all' ? 'Todos' : categoryLabels[cat]}</span>
          </button>
        );
      })}
    </div>
  );
}
