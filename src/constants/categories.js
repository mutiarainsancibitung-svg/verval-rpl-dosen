import {
  Award,
  ClipboardCheck,
  Files,
  GraduationCap,
  Lightbulb,
} from 'lucide-react';

export const CATEGORY_DEFINITIONS = [
  {
    id: 'pedagogik',
    label: 'Kompetensi Pedagogik',
    title: 'Pengembangan Kompetensi Pedagogik',
    docColumn: 'D',
    scoreColumns: ['K', 'L', 'M'],
    iconKey: 'graduation-cap',
    Icon: GraduationCap,
  },
  {
    id: 'perangkat',
    label: 'Perangkat Pembelajaran',
    title: 'Penyusunan Perangkat Pembelajaran',
    docColumn: 'E',
    scoreColumns: ['N', 'O', 'P'],
    iconKey: 'files',
    Icon: Files,
  },
  {
    id: 'profesional',
    label: 'Kompetensi Profesional',
    title: 'Pengembangan Kompetensi Profesional',
    docColumn: 'F',
    scoreColumns: ['Q', 'R', 'S'],
    iconKey: 'award',
    Icon: Award,
  },
  {
    id: 'administrasi',
    label: 'Administrasi Pembelajaran',
    title: 'Pengelolaan Administrasi Pembelajaran',
    docColumn: 'G',
    scoreColumns: ['T', 'U', 'V'],
    iconKey: 'clipboard-check',
    Icon: ClipboardCheck,
  },
  {
    id: 'inovasi',
    label: 'Inovasi Pembelajaran',
    title: 'Inovasi Pembelajaran',
    docColumn: 'H',
    scoreColumns: ['W', 'X', 'Y'],
    iconKey: 'lightbulb',
    Icon: Lightbulb,
  },
];

export const CATEGORY_ICON_MAP = {
  pedagogik: GraduationCap,
  'graduation-cap': GraduationCap,
  perangkat: Files,
  files: Files,
  profesional: Award,
  award: Award,
  administrasi: ClipboardCheck,
  'clipboard-check': ClipboardCheck,
  inovasi: Lightbulb,
  lightbulb: Lightbulb,
};

export const DEFAULT_CATEGORY_ID = 'pedagogik';

export function mergeCategoriesWithMetadata(apiCategories) {
  if (!Array.isArray(apiCategories) || apiCategories.length === 0) {
    return CATEGORY_DEFINITIONS;
  }

  const byId = new Map(CATEGORY_DEFINITIONS.map((item) => [item.id, item]));
  return apiCategories.map((cat) => {
    const base = byId.get(cat.id);
    return {
      ...(base || {}),
      ...cat,
      label: cat.shortTitle || cat.label || base?.label || cat.id,
      title: cat.title || base?.title || cat.shortTitle || cat.id,
      Icon: CATEGORY_ICON_MAP[cat.icon] || CATEGORY_ICON_MAP[cat.id] || base?.Icon || Files,
    };
  });
}
