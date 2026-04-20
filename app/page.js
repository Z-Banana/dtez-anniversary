'use client';

import { useState, useEffect, useRef } from 'react';

export default function Home() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const targetDate = new Date(2026, 9, 18, 0, 0, 0);

  const [blessings, setBlessings] = useState([]);
  const [nickname, setNickname] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState('');

  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const fetchBlessings = async () => {
    try {
      const res = await fetch('/api/blessings');
      if (!res.ok) throw new Error('加载失败');
      const data = await res.json();
      setBlessings(data);
      setLoadError('');
    } catch (err) {
      setLoadError('加载祝福失败，请刷新重试');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nickname.trim() || !message.trim()) {
      alert('请填写昵称和祝福语');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/blessings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: nickname.trim(), message: message.trim() })
      });
      if (res.ok) {
        setNickname('');
        setMessage('');
        fetchBlessings();
      } else {
        const error = await res.json();
        alert(error.error || '提交失败');
      }
    } catch (err) {
      alert('网络错误，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const diff = targetDate - now;
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (86400000)) / (3600000));
      const minutes = Math.floor((diff % 3600000) / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setTimeLeft({ days, hours, minutes, seconds });
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  useEffect(() => {
    fetchBlessings();
  }, []);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.log('播放失败，可能没有音频文件'));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return `${date.getMonth()+1}/${date.getDate()} ${date.getHours().toString().padStart(2,'0')}:${date.getMinutes().toString().padStart(2,'0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      <audio ref={audioRef} src="/school_anthem.mp3" loop />

      <nav className="sticky top-0 z-50 backdrop-blur-md bg-white/70 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-bold text-red-800">大同二中</span>
              <span className="text-gray-600">| 校庆盛典</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-4">建校<span className="text-red-600">七十周年</span>校庆</h1>
          <p className="text-xl text-gray-600 mb-8">薪火相传 · 筑梦未来</p>
          
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-xl p-6 max-w-3xl mx-auto mb-8">
            <h2 className="text-2xl font-semibold text-gray-700 mb-4">距离校庆日还有</h2>
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-red-700 text-white rounded-xl p-4 shadow-lg">
                <div className="text-4xl md:text-5xl font-bold">{timeLeft.days}</div>
                <div className="text-sm">天</div>
              </div>
              <div className="bg-red-700 text-white rounded-xl p-4 shadow-lg">
                <div className="text-4xl md:text-5xl font-bold">{timeLeft.hours}</div>
                <div className="text-sm">时</div>
              </div>
              <div className="bg-red-700 text-white rounded-xl p-4 shadow-lg">
                <div className="text-4xl md:text-5xl font-bold">{timeLeft.minutes}</div>
                <div className="text-sm">分</div>
              </div>
              <div className="bg-red-700 text-white rounded-xl p-4 shadow-lg">
                <div className="text-4xl md:text-5xl font-bold">{timeLeft.seconds}</div>
                <div className="text-sm">秒</div>
              </div>
            </div>
          </div>

          <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-xl p-6 max-w-md mx-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <svg className="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.995 4.995 0 005 14c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V7.82l8-1.6v5.894A4.995 4.995 0 0015 12c-1.657 0-3 .895-3 2s1.343 2 3 2 3-.895 3-2V3z" />
                </svg>
                <span className="font-medium text-gray-700">大同二中校歌</span>
              </div>
              <button
                onClick={togglePlay}
                className="bg-red-600 hover:bg-red-700 text-white rounded-full p-3 transition shadow-md"
              >
                {isPlaying ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">校史长廊</h2>
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
            <iframe
              src="/timeline.html"
              className="w-full h-[600px] md:h-[700px]"
              title="校史时间轴"
              style={{ border: 'none' }}
              loading="lazy"
            />
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 mb-12">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">❤️ 校友祝福墙</h2>
          
          <form onSubmit={handleSubmit} className="max-w-2xl mx-auto mb-12 space-y-4">
            <div>
              <input
                type="text"
                placeholder="您的昵称"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-400 focus:border-transparent"
                maxLength={20}
                required
              />
            </div>
            <div>
              <textarea
                placeholder="写下对母校的祝福..."
                rows="3"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-400 focus:border-transparent"
                maxLength={200}
                required
              ></textarea>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-lg transition disabled:opacity-50"
            >
              {submitting ? '提交中...' : '送上祝福'}
            </button>
          </form>

          {loadError && <p className="text-red-500 text-center">{loadError}</p>}
          <div className="grid gap-4 md:grid-cols-2 max-h-[600px] overflow-y-auto p-2">
            {blessings.length === 0 && !loadError ? (
              <p className="text-gray-500 text-center col-span-2">暂无祝福，来做第一个送祝福的人吧！</p>
            ) : (
              blessings.map((bless) => (
                <div key={bless.id} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-red-700">{bless.nickname}</span>
                    <span className="text-xs text-gray-400">{formatDate(bless.created_at)}</span>
                  </div>
                  <p className="text-gray-700">{bless.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      <footer className="bg-gray-800 text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>© 2025 大同市第二中学校庆筹备委员会 | 薪火相传七十载，筑梦未来续华章</p>
        </div>
      </footer>
    </div>
  );
}