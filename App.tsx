
import React, { useState, useEffect, useCallback } from 'react';

const ConfettiPiece: React.FC<{ initialX: number, initialY: number, color: string }> = ({ initialX, initialY, color }) => {
  return (
    <div
      className="absolute w-2 h-4 rounded-full"
      style={{
        backgroundColor: color,
        left: `${initialX}vw`,
        top: `${initialY}vh`,
        animation: `confetti-fall ${1.5 + Math.random() * 2}s linear ${Math.random() * 2}s forwards`,
      }}
    >
      <style>{`
        @keyframes confetti-fall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(${Math.random() * 720}deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
};


const App: React.FC = () => {
  const [masterPeopleList, setMasterPeopleList] = useState<string[]>([]);
  const [availablePeople, setAvailablePeople] = useState<string[]>([]);
  const [winner, setWinner] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [spinColor, setSpinColor] = useState<string>('bg-indigo-500');
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const confettiColors = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef'];
  const confettiPieces = Array.from({ length: 100 }).map((_, i) => ({
    id: i,
    initialX: Math.random() * 100,
    initialY: -10 - Math.random() * 20,
    color: confettiColors[i % confettiColors.length],
  }));

  const spinningColors = [
    'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-lime-500',
    'bg-green-500', 'bg-teal-500', 'bg-cyan-500', 'bg-blue-500',
    'bg-indigo-500', 'bg-purple-500', 'bg-fuchsia-500', 'bg-pink-500'
  ];

  useEffect(() => {
    const fetchSheetData = async () => {
      // The provided sheet URL is converted to a CSV export URL
      const sheetUrl = 'https://docs.google.com/spreadsheets/d/1p8nk0OyIvgIvQRq74oy9a4zW0BxtJDErUC1teBdQieM/export?format=csv';
      try {
        const response = await fetch(sheetUrl);
        if (!response.ok) {
          throw new Error('ไม่สามารถโหลดข้อมูลได้ กรุณาตรวจสอบลิงก์และการตั้งค่าการแชร์');
        }
        const csvText = await response.text();
        // Parse CSV: split by new line, trim whitespace, filter empty lines, and remove header row
        const names = csvText.split('\n').map(line => line.trim()).filter(Boolean).slice(1);
        if (names.length === 0) {
            throw new Error('ไม่พบรายชื่อใน Google Sheet');
        }
        setMasterPeopleList(names);
        setAvailablePeople(names);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSheetData();
  }, []);


  useEffect(() => {
    let interval: number | undefined;
    if (isSpinning) {
      interval = setInterval(() => {
        setSpinColor(prev => {
          const currentIndex = spinningColors.indexOf(prev);
          const nextIndex = (currentIndex + 1) % spinningColors.length;
          return spinningColors[nextIndex];
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isSpinning, spinningColors]);
  
  const handleStart = useCallback(() => {
    if (availablePeople.length === 0 || isSpinning) {
      return;
    }

    setIsSpinning(true);
    setWinner(null);
    setShowConfetti(false);

    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * availablePeople.length);
      const selectedWinner = availablePeople[randomIndex];
      
      setWinner(selectedWinner);
      setAvailablePeople(prev => prev.filter(p => p !== selectedWinner));
      setIsSpinning(false);
      setShowConfetti(true);
      setTimeout(()=> setShowConfetti(false), 5000)
    }, 5000);
  }, [availablePeople, isSpinning]);

  const handleReset = useCallback(() => {
    setAvailablePeople(masterPeopleList);
    setWinner(null);
    setIsSpinning(false);
    setShowConfetti(false);
  }, [masterPeopleList]);

  const getDisplayContent = () => {
    if (isSpinning) {
      return <span className="animate-pulse">กำลังสุ่ม...</span>;
    }
    if (winner) {
      return <span className="animate-bounce">{winner}</span>;
    }
    if (masterPeopleList.length > 0 && availablePeople.length === 0) {
      return "สุ่มครบทุกคนแล้ว!";
    }
    return "???";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-gray-900 text-white flex flex-col items-center justify-center p-4">
        <h2 className="text-3xl animate-pulse">กำลังโหลดรายชื่อจาก Google Sheet...</h2>
      </div>
    );
  }

  if (error) {
     return (
      <div className="min-h-screen w-full bg-gray-900 text-white flex flex-col items-center justify-center p-4 text-center">
        <h2 className="text-3xl text-red-500 mb-4">เกิดข้อผิดพลาด</h2>
        <p className="text-xl bg-red-900/50 p-4 rounded-lg">{error}</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full bg-gray-900 text-white flex flex-col items-center justify-center p-4 overflow-hidden">
      {showConfetti && confettiPieces.map(p => <ConfettiPiece key={p.id} {...p} />)}
      
      <div className="z-10 w-full max-w-2xl text-center bg-gray-800/50 backdrop-blur-sm p-8 rounded-3xl shadow-2xl border border-gray-700">
        <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 text-transparent bg-clip-text mb-4">
          ระบบสุ่มเลือกผู้โชคดี
        </h1>
        <p className="text-gray-300 mb-8 text-lg">
          เหลือผู้ท้าชิง {availablePeople.length} จาก {masterPeopleList.length} คน
        </p>

        <div 
          className={`w-full h-48 md:h-64 flex items-center justify-center rounded-2xl mb-8 transition-colors duration-100 shadow-lg text-5xl md:text-7xl font-bold ${isSpinning ? spinColor : 'bg-gray-700'}`}
        >
          {getDisplayContent()}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleStart}
            disabled={isSpinning || availablePeople.length === 0}
            className="w-full sm:w-auto px-10 py-4 text-2xl font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed disabled:text-gray-400 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-indigo-400"
          >
            เริ่มต้น
          </button>
          <button
            onClick={handleReset}
            className="w-full sm:w-auto px-10 py-4 text-2xl font-bold text-gray-900 bg-gray-300 rounded-xl hover:bg-white transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-gray-400"
          >
            รีเซ็ต
          </button>
        </div>
      </div>
       <footer className="absolute bottom-4 text-gray-500 text-sm">
        สร้างสรรค์ด้วยความสนุกสนาน
      </footer>
    </div>
  );
};

export default App;
