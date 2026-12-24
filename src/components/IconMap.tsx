import {
  Award,
  Bed,
  BookOpen,
  Ear,
  Gift,
  HandHelping,
  Heart,
  Home,
  IceCream,
  MessageCircleHeart,
  Moon,
  Palette,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Sun,
  Trophy,
  Tv,
  Utensils,
} from 'lucide-react';
import type { IconKey } from '../types/app';

export const ICON_OPTIONS: { key: IconKey; label: string }[] = [
  { key: 'sparkles', label: 'خير' },
  { key: 'moon', label: 'صلاة' },
  { key: 'message-circle-heart', label: 'أدب' },
  { key: 'ear', label: 'سماع' },
  { key: 'hand-helping', label: 'مساعدة' },
  { key: 'heart', label: 'محبة' },
  { key: 'home', label: 'البيت' },
  { key: 'star', label: 'نجمة' },
  { key: 'book-open', label: 'مذاكرة' },
  { key: 'utensils', label: 'أكل' },
  { key: 'bed', label: 'نوم' },
  { key: 'tv', label: 'شاشة' },
  { key: 'gift', label: 'هدية' },
  { key: 'ice-cream', label: 'تحلية' },
  { key: 'trophy', label: 'كأس' },
  { key: 'smile', label: 'ابتسامة' },
  { key: 'shield-check', label: 'انضباط' },
  { key: 'award', label: 'وسام' },
  { key: 'palette', label: 'رسم' },
  { key: 'sun', label: 'نشاط' },
];

export function CategoryIcon({
  name,
  className = 'w-5 h-5',
  filled = false,
}: {
  name: IconKey;
  className?: string;
  filled?: boolean;
}) {
  const fillProps = filled ? { fill: 'currentColor' } : {};
  switch (name) {
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'moon':
      return <Moon className={className} {...fillProps} />;
    case 'message-circle-heart':
      return <MessageCircleHeart className={className} />;
    case 'ear':
      return <Ear className={className} />;
    case 'hand-helping':
      return <HandHelping className={className} />;
    case 'heart':
      return <Heart className={className} {...fillProps} />;
    case 'home':
      return <Home className={className} />;
    case 'book-open':
      return <BookOpen className={className} />;
    case 'utensils':
      return <Utensils className={className} />;
    case 'bed':
      return <Bed className={className} />;
    case 'tv':
      return <Tv className={className} />;
    case 'gift':
      return <Gift className={className} />;
    case 'ice-cream':
      return <IceCream className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'smile':
      return <Smile className={className} />;
    case 'shield-check':
      return <ShieldCheck className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'palette':
      return <Palette className={className} />;
    case 'sun':
      return <Sun className={className} />;
    case 'star':
    default:
      return <Star className={className} {...fillProps} />;
  }
}
