import { useEffect, useRef, useState } from 'react';
import { RoflDialog } from '@/shared/ui/RoflDialog';
import { AccountPanel } from '@/features/account/AccountPanel';

export function Home() {
  const [showPhoto, setShowPhoto] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!showPhoto) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(`${import.meta.env.BASE_URL}zvonok-skype-no-eto-gromko.mp3`);
      audioRef.current.loop = true;
    }
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(() => {});
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, [showPhoto]);

  return (
    <>
      <div className="bg-laba flex-1 min-h-screen flex flex-col overflow-y-auto">
        <img
          src={`${import.meta.env.BASE_URL}images (6).jpg `}
          className="w-full h-60 border-b-2 border-white cursor-pointer"
          onClick={() => setShowPhoto(true)}
        />
        <div className="p-6 flex flex-col gap-6">
          <p className="text-white font-bold">ТУТ МОГЛА БЫТЬ ВАША РЕКЛАМА</p>
          <AccountPanel />
        </div>
      </div>

      {showPhoto && (
        <RoflDialog open={showPhoto} onRealClose={() => setShowPhoto(false)} className="max-w-md bg-black">
          <a href="https://example.com" target="_blank" rel="noopener noreferrer">
            <img
              src={`${import.meta.env.BASE_URL}6f0ebf291422a4daab23c53759b1b5ea.jpg`}
              className="block w-full h-auto cursor-pointer"
            />
          </a>
        </RoflDialog>
      )}
    </>
  );
}