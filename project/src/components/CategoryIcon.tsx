import { AlertCircle, Briefcase, Cake, Heart, Lightbulb, Tag, Users } from 'lucide-react';
import type { Category } from '@/lib/types';

const ICONS: Record<Category, typeof Tag> = {
  Personal: Heart,
  Work: Briefcase,
  Ideas: Lightbulb,
  People: Users,
  Birthdays: Cake,
  Important: AlertCircle,
  Other: Tag,
};

export default function CategoryIcon({ category, className = 'w-3.5 h-3.5' }: { category: Category; className?: string }) {
  const Icon = ICONS[category] ?? Tag;
  return <Icon className={className} />;
}
