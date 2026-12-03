import { useState } from 'react';
import { useApp } from '@/shared/model/appContext';
import { RoflDialog } from '@/shared/ui/RoflDialog';

export function AccountPanel() {
  const { user, lang, t, register, activatePremium, setLang } = useApp();
  const [loginInput, setLoginInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [payOpen, setPayOpen] = useState(false);
  const [cardSlider, setCardSlider] = useState<number>(4276000000000000);
  const [cvvInput, setCvvInput] = useState('');
  const [payError, setPayError] = useState<string | null>(null);

  const [langCheckOpen, setLangCheckOpen] = useState(false);
  const [arabicAnswer, setArabicAnswer] = useState('');
  const [langError, setLangError] = useState<string | null>(null);

  const handleRegister = () => {
    setAuthError(null);
    const trimmed = loginInput.trim();
    if (trimmed.length < 4) {
      setAuthError('Логин слишком короткий (минимум 4 символа)');
      return;
    }
    if (/[аеёиоуыэюяaeiouy]/i.test(trimmed)) {
      setAuthError('Гласные буквы в логине запрещены политикой безопасности ТОГУ');
      return;
    }
    register(trimmed);
  };

  const handleConfirmPayment = () => {
    setPayError(null);
    const formatted = String(cardSlider).padStart(16, '0');
    if (!formatted.startsWith('2200') && !formatted.startsWith('4276')) {
      setPayError('Принимаются только карты МИР (начинаются на 2200) или Сбер (4276). Крути ползунок точнее!');
      return;
    }
    if (!/^\d{3}$/.test(cvvInput)) {
      setPayError('Введи 3 цифры с оборота (можно любые, мы не проверяем)');
      return;
    }
    activatePremium();
    setPayOpen(false);
  };

  const handleLanguageSwitchClick = () => {
    if (lang === 'en') {
      setLang('ru');
      return;
    }
    setArabicAnswer('');
    setLangError(null);
    setLangCheckOpen(true);
  };

  const handleVerifyArabic = () => {
    if (!/[\u0600-\u06FF]/.test(arabicAnswer.trim())) {
      setLangError('Неверно! Чтобы доказать знание английского, введи хотя бы одно слово на арабском.');
      return;
    }
    setLang('en');
    setLangCheckOpen(false);
  };

  return (
    <div className="border-2 border-white bg-zinc-900/90 text-white p-5 max-w-xl flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-700 pb-3">
        <h2 className="text-lg font-bold">{t('accountTitle')}</h2>
        <button
          type="button"
          onClick={handleLanguageSwitchClick}
          className="px-3 py-1 border border-white text-xs hover:bg-white hover:text-black cursor-pointer"
        >
          {t('langBtn')}
        </button>
      </div>

      {!user ? (
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={loginInput}
            onChange={(e) => setLoginInput(e.target.value)}
            placeholder={t('loginPlaceholder')}
            className="px-3 py-2 bg-black border border-white text-white font-mono outline-none"
          />
          <button
            type="button"
            onClick={handleRegister}
            className="px-4 py-2 border border-white bg-zinc-800 hover:bg-zinc-700 font-semibold cursor-pointer self-start"
          >
            {t('registerBtn')}
          </button>
          {authError && <p className="text-red-400 text-sm">{authError}</p>}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="font-mono text-sm">
            Студент: <span className="font-bold">{user.login}</span>
          </p>

          {user.isPremium ? (
            <div className="px-3 py-2 border border-white bg-black font-mono text-sm">
              {t('vipBadge')}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setPayOpen(true)}
              className="px-4 py-2 border border-white bg-zinc-800 hover:bg-white hover:text-black font-bold cursor-pointer self-start"
            >
              {t('buySubBtn')}
            </button>
          )}
        </div>
      )}

      <RoflDialog open={payOpen} onRealClose={() => setPayOpen(false)} className="p-6 border-2 border-white bg-zinc-950">
        <div className="flex flex-col gap-4 pt-6">
          <h3 className="text-lg font-bold">Оформление подписки «ТОГУ+» (0 ₽ / навсегда)</h3>
          <p className="text-xs text-zinc-400">
            В целях защиты от кейлоггеров выберите номер вашей банковской карты ползунком:
          </p>

          <div className="font-mono text-lg text-center border border-zinc-700 py-2 bg-black tracking-widest">
            {String(cardSlider)
              .padStart(16, '0')
              .replace(/(.{4})/g, '$1 ')
              .trim()}
          </div>

          <input
            type="range"
            min={2200000000000000}
            max={5999999999999999}
            step={137}
            value={cardSlider}
            onChange={(e) => setCardSlider(Number(e.target.value))}
            className="w-full cursor-pointer"
          />

          <div className="flex items-center gap-3">
            <span className="text-sm">CVC/CVV:</span>
            <input
              type="text"
              maxLength={3}
              value={cvvInput}
              onChange={(e) => setCvvInput(e.target.value.replace(/\D/g, ''))}
              placeholder="000"
              className="w-20 px-2 py-1 bg-black border border-white font-mono text-center"
            />
          </div>

          {payError && <p className="text-red-400 text-xs">{payError}</p>}

          <button
            type="button"
            onClick={handleConfirmPayment}
            className="px-4 py-2 border border-white bg-zinc-800 hover:bg-white hover:text-black font-bold cursor-pointer"
          >
            Оплатить и отключить рекламу
          </button>
        </div>
      </RoflDialog>

      <RoflDialog open={langCheckOpen} onRealClose={() => setLangCheckOpen(false)} className="p-6 border-2 border-white bg-zinc-950">
        <div className="flex flex-col gap-4 pt-6">
          <h3 className="text-lg font-bold">Are you sure you speak London?</h3>
          <p className="text-sm text-zinc-300">
            Подтвердите знание английского языка: напишите слово «пельмень» или любую фразу на арабском языке (например: مرحبا).
          </p>
          <input
            type="text"
            dir="rtl"
            value={arabicAnswer}
            onChange={(e) => setArabicAnswer(e.target.value)}
            placeholder="اكتب هنا..."
            className="px-3 py-2 bg-black border border-white text-white text-right font-mono"
          />
          {langError && <p className="text-red-400 text-xs">{langError}</p>}
          <button
            type="button"
            onClick={handleVerifyArabic}
            className="px-4 py-2 border border-white bg-zinc-800 hover:bg-white hover:text-black font-bold cursor-pointer"
          >
            Подтвердить (I speak London)
          </button>
        </div>
      </RoflDialog>
    </div>
  );
}