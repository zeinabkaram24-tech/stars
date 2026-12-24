import type {
  AppData,
  CategoryAccentKey,
  CategoryItem,
  ChildId,
  ChildProfile,
  RewardItem,
} from '../types/app';

export const CHILD_PROFILES: Record<ChildId, ChildProfile> = {
  farida: {
    id: 'farida',
    name: 'فريدة',
    avatar: '/src/assets/images/avatar_farida_1798110854290.jpg',
    accentHex: '#B83B68',
    softBgClass: 'bg-[#FDF2F6]',
    ringClass: 'ring-[#F2CAD8]',
    textClass: 'text-[#A02D57]',
    buttonBgClass: 'bg-[#B83B68]',
    buttonHoverClass: 'hover:bg-[#9E2F57]',
    progressBgClass: 'bg-[#B83B68]',
  },
  fahd: {
    id: 'fahd',
    name: 'فهد',
    avatar: '/src/assets/images/avatar_fahd_1798110856382.jpg',
    accentHex: '#0E7490',
    softBgClass: 'bg-[#EEF8FA]',
    ringClass: 'ring-[#BEE3EB]',
    textClass: 'text-[#0B5F76]',
    buttonBgClass: 'bg-[#0E7490]',
    buttonHoverClass: 'hover:bg-[#0B5F76]',
    progressBgClass: 'bg-[#0E7490]',
  },
};

export const CHILD_LIST: ChildProfile[] = [
  CHILD_PROFILES.farida,
  CHILD_PROFILES.fahd,
];

export const REWARDS_BANNER_PATH =
  '/src/assets/images/rewards_banner_1798110854026.jpg';

export const CATEGORY_ACCENT_STYLES: Record<
  CategoryAccentKey,
  { iconBg: string; iconText: string }
> = {
  emerald: { iconBg: 'bg-emerald-50', iconText: 'text-emerald-700' },
  teal: { iconBg: 'bg-teal-50', iconText: 'text-teal-700' },
  sky: { iconBg: 'bg-sky-50', iconText: 'text-sky-700' },
  indigo: { iconBg: 'bg-indigo-50', iconText: 'text-indigo-700' },
  amber: { iconBg: 'bg-amber-50', iconText: 'text-amber-700' },
  rose: { iconBg: 'bg-rose-50', iconText: 'text-rose-700' },
  slate: { iconBg: 'bg-slate-100', iconText: 'text-slate-700' },
  violet: { iconBg: 'bg-violet-50', iconText: 'text-violet-700' },
};

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-good-deeds',
    name: 'الأفعال الحلوة',
    description: 'الصدق، اللطف، التصرفات الجميلة والمبادرة بالخير',
    icon: 'sparkles',
    accent: 'emerald',
    isDefault: true,
    plusExamples: [
      'قال الصدق من غير خوف',
      'عمل حاجة حلوة من نفسه',
      'اعتذر لما غلط بهدوء',
      'شارك حاجته مع غيره',
    ],
    minusExamples: ['كدب أو خبى حاجة', 'تصرف مش لطيف', 'رد بطريقة وحشة'],
  },
  {
    id: 'cat-prayer',
    name: 'الصلاة',
    description: 'المحافظة على الصلاة في وقتها والوضوء والأذكار',
    icon: 'moon',
    accent: 'teal',
    isDefault: true,
    plusExamples: [
      'صلى في وقته لوحده',
      'اتوضأ كويس بهدوء',
      'قال الأذكار بعد الصلاة',
      'قرأ قرآن أو سمع كويس',
    ],
    minusExamples: ['فوّت صلاة أو اتكسل', 'لعب وقت الصلاة', 'ماكملش الوضوء'],
  },
  {
    id: 'cat-polite-request',
    name: 'الطلب بأدب',
    description: 'من فضلك وشكراً والكلام بصوت هادي من غير زعيق',
    icon: 'message-circle-heart',
    accent: 'sky',
    isDefault: true,
    plusExamples: [
      'طلب بأدب وقال لو سمحت',
      'قال شكراً بعد ما أخد الحاجة',
      'اتكلم بصوت هادي ومؤدب',
      'استنى دوره في الكلام',
    ],
    minusExamples: ['طلب بالزعيق أو العياط', 'شد الحاجة من غير استئذان', 'قاطع الكلام'],
  },
  {
    id: 'cat-listening',
    name: 'سماع الكلام',
    description: 'الاستجابة من أول مرة والالتزام بالروتين والمواعيد',
    icon: 'ear',
    accent: 'indigo',
    isDefault: true,
    plusExamples: [
      'سمع الكلام من أول مرة',
      'قفل التابلت/التلفزيون وقت ما اتطلب',
      'راح ينام في معاده بهدوء',
      'ذاكر أو خلص الواجب من غير عند',
    ],
    minusExamples: ['عاند وماسمعش الكلام', 'احتاج يتنده أكتر من مرة', 'ماالتزمش بالوقت'],
  },
  {
    id: 'cat-help-sibling',
    name: 'مساعدة أخويا',
    description: 'المعاونة في اللعب أو المذاكرة ومشاركة الأدوات',
    icon: 'hand-helping',
    accent: 'amber',
    isDefault: true,
    plusExamples: [
      'ساعد أخوه في حاجة محتاجها',
      'شاركه ألعابه بفرح',
      'علّمه أو فهّمه حاجة بحنية',
      'صبر عليه واستنى دوره',
    ],
    minusExamples: ['رفض يساعد وهو يقدر', 'ماشاركش اللعبة بتاعته', 'أخد حاجة أخوه بالقوة'],
  },
  {
    id: 'cat-love-sibling',
    name: 'حب أخويا',
    description: 'الكلام الحلو واللعب سوا من غير خناق أو مضايقة',
    icon: 'heart',
    accent: 'rose',
    isDefault: true,
    plusExamples: [
      'قال كلمة حلوة لأخوه',
      'حضن أخوه وصالحه',
      'لعبوا سوا من غير خناق',
      'طبطب عليه لما زعل',
    ],
    minusExamples: ['ضايق أو غاظ أخوه', 'ضرب أو زق أخوه', 'قال كلمة تضايقه'],
  },
  {
    id: 'cat-cleaning',
    name: 'تنظيف البيت',
    description: 'ترتيب الأوضة والألعاب والسرير والمساعدة في البيت',
    icon: 'home',
    accent: 'violet',
    isDefault: true,
    plusExamples: [
      'لم ألعابه كلها بعد اللعب',
      'رتب سريره أو أوضته',
      'حط طبقه أو هدومه في مكانها',
      'ساعد ماما في ترتيب البيت',
    ],
    minusExamples: ['ساب ألعابه مرمية', 'رفض يرتب بعد ما خلص', 'عمل فوضى وماشالش'],
  },
  {
    id: 'cat-other',
    name: 'حاجات تانية',
    description: 'النظافة الشخصية، المدرسة، الأكل الصحي وأي تصرف تاني',
    icon: 'star',
    accent: 'slate',
    isDefault: true,
    plusExamples: [
      'غسل سنانه وإيده لوحده',
      'خلص أكله كله بنظام',
      'أكل فاكهة أو أكل صحي',
      'كان شاطر وهادي بره البيت',
    ],
    minusExamples: ['كسل يغسل سنانه', 'عمل دوشة في وقت غلط', 'سلوك محتاج يتعدل'],
  },
];

export const DEFAULT_REWARDS: RewardItem[] = [
  {
    id: 'rew-movie',
    title: 'اختيار فيلم السهرة',
    description: 'يختار الفيلم أو الكرتون اللي العيلة كلها تتفرج عليه',
    starsCost: 2,
    icon: 'tv',
  },
  {
    id: 'rew-snack',
    title: 'آيس كريم أو حلويات مفضلة',
    description: 'تحلية خاصة من اختيار البطل في نهاية اليوم أو الأسبوع',
    starsCost: 3,
    icon: 'ice-cream',
  },
  {
    id: 'rew-screen',
    title: 'نصف ساعة ألعاب زيادة',
    description: 'وقت إضافي مسموح للعب أو الرسم أو النشاط المفضل',
    starsCost: 4,
    icon: 'sun',
  },
  {
    id: 'rew-outing',
    title: 'خروجة أو مشوار مميز',
    description: 'مشوار قصير للمكان اللي بيحبه مع ماما وبابا',
    starsCost: 6,
    icon: 'award',
  },
  {
    id: 'rew-gift',
    title: 'هدية مميزة من اختياره',
    description: 'لعبة أو كتاب أو مفاجأة جميلة بعد تجميع النجوم',
    starsCost: 10,
    icon: 'gift',
  },
];

export function createInitialAppData(): AppData {
  return {
    version: 1,
    settings: {
      pointsPerStar: 10,
      soundEnabled: true,
      allowNegativePool: true,
    },
    categories: DEFAULT_CATEGORIES,
    entries: [],
    rewards: DEFAULT_REWARDS,
    redemptions: [],
  };
}
