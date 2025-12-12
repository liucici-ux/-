import React, { useState, useEffect } from 'react';
import Scene from './components/Scene';

const App: React.FC = () => {
  const [isFormed, setIsFormed] = useState(false);
  const [showCard, setShowCard] = useState(false);

  // Logic to show greeting card shortly after tree forms
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (isFormed) {
      timer = setTimeout(() => setShowCard(true), 2500); // Wait for animation
    } else {
      setShowCard(false);
    }
    return () => clearTimeout(timer);
  }, [isFormed]);

  return (
    <div className="relative w-full h-screen bg-black">
      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-0">
        <Scene isFormed={isFormed} />
      </div>

      {/* UI Overlay Layer */}
      <div className="absolute inset-0 z-10 pointer-events-none flex flex-col items-center justify-between p-8">
        
        {/* Header */}
        <header className="text-center mt-4 opacity-80">
          <h1 className="font-serif text-xs tracking-[0.5em] text-yellow-500 uppercase">
            The Grand Holiday Experience
          </h1>
        </header>

        {/* Greeting Card - Shows only when formed */}
        <div 
          className={`
            transition-all duration-1000 ease-out transform
            ${showCard ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-10 scale-95'}
            pointer-events-auto
          `}
        >
          <div className="bg-gradient-to-br from-gray-100 to-gray-300 w-[90vw] max-w-md p-1 shadow-2xl rounded-sm rotate-1 border border-gray-400">
             <div className="bg-white border-2 border-double border-gray-300 p-8 text-center h-full flex flex-col items-center justify-center">
                <div className="w-12 h-12 mb-4 bg-yellow-500 rounded-full flex items-center justify-center shadow-lg">
                   <span className="text-2xl text-white">🎄</span>
                </div>
                <h2 className="font-serif text-4xl text-emerald-900 mb-2 font-bold tracking-tight">
                  Merry Christmas
                </h2>
                <p className="font-serif italic text-gray-500 text-sm mt-2">
                  Wishing you a holiday season filled with grandeur, light, and prosperity.
                </p>
                <div className="w-16 h-0.5 bg-yellow-500 mt-6 mb-2"></div>
             </div>
          </div>
        </div>

        {/* Controls */}
        <div className="mb-8 pointer-events-auto">
          <button
            onClick={() => setIsFormed(!isFormed)}
            className={`
              relative overflow-hidden group px-8 py-3 rounded-none border border-yellow-600
              transition-all duration-500 ease-in-out
              ${isFormed ? 'bg-transparent' : 'bg-emerald-900/80'}
            `}
          >
            {/* Button Background Gradient */}
            <div className={`absolute inset-0 w-full h-full bg-gradient-to-r from-yellow-700 via-yellow-500 to-yellow-700 opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
            
            {/* Button Content */}
            <span className="relative z-10 font-serif text-lg tracking-widest text-yellow-100 group-hover:text-white uppercase">
              {isFormed ? 'Disperse' : 'Assemble Tree'}
            </span>
            
            {/* Shine effect */}
            <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-40 group-hover:animate-shine" />
          </button>
        </div>
      </div>
      
      {/* CSS for custom animation */}
      <style>{`
        @keyframes shine {
          100% {
            left: 125%;
          }
        }
        .animate-shine {
          animation: shine 1s;
        }
      `}</style>
    </div>
  );
};

export default App;