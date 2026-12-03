import { createContext, ReactNode, useContext, useState } from 'react';

export type Lang = 'ru' | 'en';

interface UserAccount {
  login: string;
  isPremium: boolean;
}

const DICT: Record<Lang, Record<string, string>> = {
  ru: {
    home: 'Домой, Уолтер',
    lab1: 'Первая лаба',
    lab2: 'Вторая лаба',
    accountTitle: 'Кабинет студента ТОГУ',
    loginPlaceholder: 'Логин (без гласных, харам)',
    registerBtn: 'Зарегистрироваться в системе',
    buySubBtn: 'Купить ТОГУ+ (убрать рекламу и интро)',
    vipBadge: 'СТАТУС: МАЖОР (ТОГУ+ АКТИВЕН)',
    adSubtext: 'Реклама отключена вашей подпиской, но мы всё равно оставили это фото',
    langBtn: 'Switch to English (Speak London?)',
    lab2Title: 'Лаба @2',
    bytesLabel: 'Количество байт (римскими цифрами I–XVI):',
    genBtn: 'Сгенерировать BitArray',
    beforeLabel: 'ДО ОПЕРАЦИИ:',
    afterLabel: 'ПОСЛЕ ОПЕРАЦИИ:',
    calcBtn: 'Вычислить',
    morseHint: 'Ввод шкалы азбукой Морзе',
  },
  en: {
    home: 'العودة إلى المنزل والتر ОХЛАДИ БАРАН',
    lab1: 'المختبر الأول УГЛЕПЛАСТИК',
    lab2: 'المختبر الثاني СЛОЖНОСТЬ ПОТРАЧЕНА',
    accountTitle: 'مكتب الطالب ПОТРАЧЕНО АККАУНТ',
    loginPlaceholder: 'اسم المستخدم БЕЗ БУКВ',
    registerBtn: 'التسجيل В СИСТЕМА ВХОД',
    buySubBtn: 'شراء الاشتراك КУПИТЬ ПРЕМИУМ БЕЗ РЕКЛАМА',
    vipBadge: 'حالة كبار الشخصيات МАЖОР ПОДПИСКА ЕСТЬ',
    adSubtext: 'تم تعطيل الإعلانات РЕКЛАМА УБРАНА А ФОТА ЕСТЬ',
    langBtn: 'Вернуть нормальный язык',
    lab2Title: 'العمل المختبري ДВА БИТОВА ШКАЛА',
    bytesLabel: 'عدد البايتات РИМСКИй ЦИФРА ТОЛЬКО:',
    genBtn: 'توليد مصفوفة СДЕЛАТЬ СЛУЧАЙНЫЙ БИТ',
    beforeLabel: 'قبل العملية БЫТЬ:',
    afterLabel: 'بعد العملية СТАТЬ:',
    calcBtn: 'احسب ВЫПОЛНИТЬ ОХЛОЖДЕНИЕ',
    morseHint: 'شفرة مورس МОРЗЯНКА',
  },
};

interface AppContextValue {
  user: UserAccount | null;
  lang: Lang;
  t: (key: string) => string;
  register: (login: string) => void;
  activatePremium: () => void;
  setLang: (lang: Lang) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_USER_KEY = 'togu_rofl_user';

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [lang, setLang] = useState<Lang>('ru');

  const register = (login: string) => {
    const next: UserAccount = { login, isPremium: false };
    setUser(next);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(next));
  };

  const activatePremium = () => {
    if (!user) return;
    const next: UserAccount = { ...user, isPremium: true };
    setUser(next);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(next));
  };

  const t = (key: string) => DICT[lang][key] ?? key;

  return (
    <AppContext.Provider value={{ user, lang, t, register, activatePremium, setLang }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}