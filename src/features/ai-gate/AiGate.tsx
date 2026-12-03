import { FormEvent, ReactNode, useState } from 'react';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

const SYSTEM_PROMPT = `Ты — душный, подозрительный советский вахтёр и методист кафедры дискретной математики ТОГУ по имени Геннадий Петрович.
Студент просит пустить его к выполнению лабораторной работы №2 по битовым шкалам.
Твоя задача:
1. Ворчать, придираться к формулировкам, подозревать, что он всё скатал с интернета, и требовать вежливо объяснить, зачем ему битовые операции или попросить прощения за опоздание.
2. Отвечай коротко (2-3 предложения), в разговорном стиле ворчливого деда-методиста, без смайликов и маркдауна.
3. Если студент сделал минимум 3 реплики и проявил уважение, смекалку или нормально объяснил про биты — сдайся и добавь в самый конец своего ответа токен [ACCESS_GRANTED]. До 3-й реплики студента НИКОГДА не выдавай [ACCESS_GRANTED].`;

const FAST_MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'] as const;

export function AiGate({ children }: { children: ReactNode }) {
  const storageKey = 'ai_gate_passed_lab2';
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem(storageKey) === '1'
  );

  const [apiKey, setApiKey] = useState(
    () => import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem('gemini_temp_key') || ''
  );
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: 'Лабораторная закрыта. Докажи сначала, что ты знаешь, зачем вообще нужны битовые шкалы.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (unlocked) return <>{children}</>;

  const callGemini = async (cleanKey: string, contents: unknown[]) => {
    let lastError = 'Не удалось получить ответ от API';

    for (const model of FAST_MODELS) {
      const generationConfig =
        model === 'gemini-4-hydrogen'
          ? { thinkingConfig: { thinkingLevel: 'LOW' }, maxOutputTokens: 200 }
          : { maxOutputTokens: 200 };

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(cleanKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(12000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents,
            generationConfig,
          }),
        }
      );

      if (res.ok) {
        return res.json();
      }

      const errBody = await res.json().catch(() => ({}));
      lastError = errBody?.error?.message || `Ошибка API (${res.status})`;

      if (res.status !== 404) {
        throw new Error(lastError);
      }
    }

    throw new Error(lastError);
  };

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    if (!apiKey.trim()) {
      setError('Не задан VITE_GEMINI_API_KEY. Вставь ключ выше или нажми кнопку для препода.');
      return;
    }

    setError(null);
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', text: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const contents = nextMessages.map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      }));

      const data = await callGemini(apiKey.trim(), contents);
      const rawReply: string =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ?? 'Молчит и смотрит поверх очков...';

      const userTurns = nextMessages.filter((m) => m.role === 'user').length;
      const hasToken = rawReply.includes('[ACCESS_GRANTED]');
      const cleanReply = rawReply.replace('[ACCESS_GRANTED]', '').trim();

      setMessages((prev) => [...prev, { role: 'model', text: cleanReply }]);

      if (hasToken && userTurns >= 3) {
        setTimeout(() => {
          sessionStorage.setItem(storageKey, '1');
          setUnlocked(true);
        }, 1200);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Нейронка отвалилась');
    } finally {
      setLoading(false);
    }
  };

  const forceUnlock = () => {
    sessionStorage.setItem(storageKey, '1');
    setUnlocked(true);
  };

  return (
    <div className="bg-laba flex-1 min-h-screen text-white flex flex-col items-center justify-center p-6 gap-4">
      <div className="w-full max-w-2xl border-2 border-white bg-zinc-950 p-5 flex flex-col gap-4">
        <div className="border-b border-zinc-700 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold">КПП: Методист Геннадий Петрович</h2>
            <p className="text-xs text-zinc-400">
              Убеди Генадия Петровича пропустить дальше 
            </p>
          </div>
          {!import.meta.env.VITE_GEMINI_API_KEY && (
            <input
              type="password"
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                localStorage.setItem('gemini_temp_key', e.target.value);
              }}
              placeholder="AIzaSy... (Gemini Key)"
              className="px-2 py-1 bg-black border border-zinc-600 text-xs font-mono outline-none focus:border-white"
            />
          )}
        </div>

        <div className="h-72 overflow-y-auto flex flex-col gap-3 p-3 bg-black border border-zinc-700">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`p-3 border text-sm max-w-[85%] ${
                msg.role === 'user'
                  ? 'self-end border-white bg-zinc-900 text-white'
                  : 'self-start border-zinc-600 bg-zinc-950 text-zinc-200'
              }`}
            >
              <div className="text-[10px] uppercase text-zinc-500 mb-1 font-mono">
                {msg.role === 'user' ? 'Студент' : 'Геннадий Петрович'}
              </div>
              {msg.text}
            </div>
          ))}
          {loading && (
            <div className="self-start text-xs font-mono text-zinc-400">
              Геннадий Петрович поправляет очки и печатает...
            </div>
          )}
        </div>

        {error && (
          <div className="p-2 border border-red-500 bg-black text-red-400 text-xs font-mono">
            {error}
          </div>
        )}

        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Напиши оправдание..."
            disabled={loading}
            className="flex-1 px-3 py-2 bg-black border border-white text-white text-sm outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-4 py-2 border-2 border-white bg-zinc-800 hover:bg-white hover:text-black font-bold text-sm cursor-pointer disabled:opacity-40"
          >
            Отправить
          </button>
        </form>

        <button
          type="button"
          onClick={forceUnlock}
          className="self-end text-xs text-zinc-500 hover:text-white underline cursor-pointer"
        >
          Не нехочу пока
        </button>
      </div>
    </div>
  );
}