import { useEffect, useState } from 'react';
import Sidebar from '../widgets/sidebar/Sidebar';
import { Home } from '../pages/home/Home';
import { LabaOne } from '../pages/lab1/LabaOne';
import { IntroVideo } from '../features/intro/IntroVideo';
import { AdModal } from '../features/ads/AdModal';
import { WordleGate } from '@/features/wordle/wordleGate';
import { AiGate } from '@/features/ai-gate/AiGate';
import { LabaTwo } from '@/pages/lab2/lab2';
import { useApp } from '@/shared/model/appContext';

export function App() {
  const { user } = useApp();
  const isPremium = Boolean(user?.isPremium);

  const [activePage, setActivePage] = useState<'home' | 'laba1' | 'laba2' | 'laba3'>('home');
  const [showIntro, setShowIntro] = useState(true);
  const [showAd, setShowAd] = useState(false);

  const introActive = showIntro && !isPremium;

  useEffect(() => {
    if (isPremium || introActive || showAd) return;

    const delay = 15_000 + Math.random() * 45_000;
    const timer = window.setTimeout(() => {
      setShowAd(true);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isPremium, introActive, showAd]);

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <Home />;
      case 'laba1':
        return (
          <WordleGate>
            <LabaOne />
          </WordleGate>
        );
      case 'laba2':
        return (
          <AiGate>
            <LabaTwo />
          </AiGate>
        );
      case 'laba3':
      default:
        return null;
    }
  };

  return (
    <>
      {introActive && <IntroVideo onEnd={() => setShowIntro(false)} />}
      {!isPremium && showAd && <AdModal open={showAd} onClose={() => setShowAd(false)} />}

      <div className="flex flex-1 flex-row">
        <Sidebar onChangePage={setActivePage} currentPage={activePage} />
        {renderPage()}
      </div>
    </>
  );
}

export default App;