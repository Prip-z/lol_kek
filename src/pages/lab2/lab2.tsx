import { useEffect, useRef, useState } from 'react';
import {
  applyBinaryBitOp,
  BitOperation,
  formatBitArray,
  generateRandomBitArray,
  parseRomanBytes,
  parseUserBitArray,
  setBitAt,
} from '@/entities/logic/bitArray';
import { assetUrl } from '@/shared/lib/assets';
import { useApp } from '@/shared/model/appContext';

const OPERATIONS: { id: BitOperation; label: string; needsSecond: boolean }[] = [
  { id: 'set1', label: 'a) Установить бит в 1', needsSecond: false },
  { id: 'set0', label: 'b) Установить бит в 0', needsSecond: false },
  { id: 'union', label: 'c) Объединение (A | B)', needsSecond: true },
  { id: 'difference', label: 'd) Разность (A \\ B)', needsSecond: true },
  { id: 'intersection', label: 'e) Пересечение (A & B)', needsSecond: true },
  { id: 'symDiff', label: 'f) Сим. разность (A ^ B)', needsSecond: true },
];

export function LabaTwo() {
  const { t } = useApp();
  const [romanInput, setRomanInput] = useState('I');
  const [bytesCount, setBytesCount] = useState<number>(1);
  const [firstScale, setFirstScale] = useState<number[]>([]);
  const [beforeScale, setBeforeScale] = useState<number[]>([]);
  const [afterScale, setAfterScale] = useState<number[] | null>(null);

  const [activeOp, setActiveOp] = useState<BitOperation>('union');
  const [bitIndexInput, setBitIndexInput] = useState('0');
  const [secondScaleInput, setSecondScaleInput] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [isPressingMorse, setIsPressingMorse] = useState(false);

  const pressStartRef = useRef<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  function playBoom() {
    if (!audioRef.current) {
      audioRef.current = new Audio(assetUrl('explosion-meme_dTCfAHs.mp3'));
    }
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(() => {});
  }

  function handleGenerate() {
    setError(null);
    try {
      const parsedBytes = parseRomanBytes(romanInput);
      const randomBits = generateRandomBitArray(parsedBytes);
      setBytesCount(parsedBytes);
      setFirstScale(randomBits);
      setBeforeScale(randomBits);
      setAfterScale(null);
      setSecondScaleInput('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка генерации');
    }
  }

  function handleMorseDown() {
    const targetLen = firstScale.length || bytesCount * 8;
    if (secondScaleInput.length >= targetLen) return;
    setIsPressingMorse(true);
    pressStartRef.current = performance.now();
  }

  function handleMorseUp() {
    if (!isPressingMorse) return;
    setIsPressingMorse(false);
    const duration = performance.now() - pressStartRef.current;
    const bit = duration >= 250 ? '1' : '0';
    setSecondScaleInput((prev) => prev + bit);
  }

  function handleCalculate() {
    setError(null);
    try {
      let result: number[];
      if (activeOp === 'set1') {
        result = setBitAt(firstScale, bitIndexInput, 1);
      } else if (activeOp === 'set0') {
        result = setBitAt(firstScale, bitIndexInput, 0);
      } else {
        const second = parseUserBitArray(secondScaleInput, firstScale.length);
        result = applyBinaryBitOp(firstScale, second, activeOp);
      }

      setBeforeScale(firstScale);
      setAfterScale(result);
      playBoom();
    } catch (e) {
      setAfterScale(null);
      setError(e instanceof Error ? e.message : 'Ошибка вычисления');
    }
  }

  const currentOpMeta = OPERATIONS.find((op) => op.id === activeOp)!;
  const targetLength = firstScale.length || bytesCount * 8;

  return (
    <div className="bg-laba flex-1 min-h-screen text-white flex flex-col items-center gap-5 p-6 font-medium overflow-x-hidden">
      <h1 className="text-xl font-bold border-b border-white pb-2">{t('lab2Title')}</h1>

      <div className="w-full max-w-3xl border-2 border-white bg-zinc-900/80 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <label className="flex items-center gap-3 text-sm">
          <span>{t('bytesLabel')}</span>
          <input
            type="text"
            value={romanInput}
            onChange={(e) => setRomanInput(e.target.value)}
            placeholder="I"
            className="w-24 px-3 py-1.5 bg-black border border-white text-white font-mono uppercase text-center outline-none"
          />
        </label>

        <button
          type="button"
          onClick={handleGenerate}
          className="px-4 py-2 border-2 border-white bg-zinc-800 hover:bg-white hover:text-black font-bold cursor-pointer"
        >
          {t('genBtn')} ({bytesCount * 8} бит)
        </button>
      </div>

      {firstScale.length > 0 && (
        <div className="w-full max-w-3xl border border-white bg-black/80 p-4 font-mono text-sm break-all">
          {formatBitArray(firstScale)}
        </div>
      )}

      <div className="w-full max-w-3xl grid grid-cols-2 sm:grid-cols-3 gap-2">
        {OPERATIONS.map((op) => {
          const isActive = op.id === activeOp;
          return (
            <button
              key={op.id}
              type="button"
              onClick={() => {
                setActiveOp(op.id);
                setError(null);
                setAfterScale(null);
              }}
              className={`px-3 py-2.5 text-sm font-bold border-2 cursor-pointer ${
                isActive
                  ? 'bg-white text-black border-white'
                  : 'bg-zinc-900 text-white border-zinc-600 hover:border-white'
              }`}
            >
              {op.label}
            </button>
          );
        })}
      </div>

      <div className="w-full max-w-3xl border-2 border-white bg-zinc-900/80 p-4 flex flex-col gap-4">
        {!currentOpMeta.needsSecond ? (
          <div className="flex items-center gap-3 text-sm">
            <span>Индекс бита (0 .. {Math.max(0, firstScale.length - 1)}):</span>
            <input
              type="number"
              value={bitIndexInput}
              onChange={(e) => setBitIndexInput(e.target.value)}
              className="w-24 px-3 py-1.5 bg-black border border-white text-white font-mono outline-none"
            />
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-xs text-zinc-300">{t('morseHint')}</p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onPointerDown={handleMorseDown}
                onPointerUp={handleMorseUp}
                onPointerLeave={handleMorseUp}
                disabled={secondScaleInput.length >= targetLength}
                className={`px-5 py-3 border-2 border-white font-mono font-bold select-none cursor-pointer ${
                  isPressingMorse ? 'bg-white text-black' : 'bg-black text-white'
                } disabled:opacity-40`}
              >
                {isPressingMorse ? 'ТИРЕ (1)...' : 'ТЕЛЕГРАФНЫЙ КЛЮЧ (НАЖМИ / УДЕРЖИВАЙ)'}
              </button>

              <button
                type="button"
                onClick={() => setSecondScaleInput((prev) => prev.slice(0, -1))}
                disabled={secondScaleInput.length === 0}
                className="px-3 py-3 border border-zinc-500 text-xs hover:border-white cursor-pointer disabled:opacity-40"
              >
                Стереть бит
              </button>

              <button
                type="button"
                onClick={() => setSecondScaleInput('')}
                disabled={secondScaleInput.length === 0}
                className="px-3 py-3 border border-zinc-500 text-xs hover:border-white cursor-pointer disabled:opacity-40"
              >
                Сброс
              </button>
            </div>

            <div className="p-3 bg-black border border-zinc-600 font-mono text-sm tracking-widest">
              Введено ({secondScaleInput.length}/{targetLength}):{' '}
              <span className="font-bold">{secondScaleInput || 'пусто'}</span>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleCalculate}
          className="self-start px-5 py-2 border-2 border-white bg-zinc-800 hover:bg-white hover:text-black font-bold cursor-pointer"
        >
          {t('calcBtn')}
        </button>
      </div>

      {error && (
        <div className="w-full max-w-3xl p-3 border-2 border-red-500 bg-black text-red-400 font-bold">
          {error}
        </div>
      )}

      {afterScale && (
        <div className="w-full max-w-3xl border-2 border-white bg-black p-4 flex flex-col gap-3 font-mono text-sm break-all">
          <div>
            <span className="text-zinc-400">{t('beforeLabel')} </span>
            {formatBitArray(beforeScale)}
          </div>
          <div className="border-t border-zinc-700 pt-3">
            <span className="text-zinc-400">{t('afterLabel')} </span>
            {formatBitArray(afterScale)}
          </div>
        </div>
      )}
    </div>
  );
}