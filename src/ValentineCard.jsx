import { useState, useRef } from 'react';
import Nat_bear from './assets/Nat_bear.jpg';
import quby_girl from './assets/quby-girl.gif';

const NO_TEXTS = ['No 😐', 'Really? 🥺', 'Please!! 😢', 'Noooo 😭', 'FINE 💔'];

export default function ValentineCardHTML() {
  const [flipped, setFlipped] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [noCount, setNoCount] = useState(0);
  const [noPos, setNoPos] = useState(null);
  const cardRef = useRef(null);

  const yesScale = 1 + noCount * 0.2;
  const noLabel = NO_TEXTS[Math.min(noCount, NO_TEXTS.length - 1)];

  const handleNo = () => {
    setNoCount((n) => n + 1);
    if (cardRef.current) {
      const r = cardRef.current.getBoundingClientRect();
      setNoPos({
        top: 20 + Math.random() * (r.height - 60),
        left: 20 + Math.random() * (r.width - 120),
      });
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Pacifico&family=Lato:wght@400;700&display=swap');

        .vc-scene {
          perspective: 1000px;
          width: 360px;
          height: 360px;
          cursor: pointer;
        }

        .vc-scene.flipped { cursor: default; }

        .vc-flipper {
          width: 100%; height: 360px;
          position: relative;
          transform-style: preserve-3d;
          transition: transform 0.7s cubic-bezier(0.4, 0.2, 0.2, 1);
        }

        .vc-scene.flipped .vc-flipper {
          transform: rotateY(180deg);
        }

        .vc-face {
          height: 360px;
          position: absolute; inset: 0;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          border-radius: 20px;
          overflow: hidden;
        }

        /* ── Front face ── */
        .vc-front {
          background: #fff0f5;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border: 2px solid rgba(232,56,109,0.2);
          box-shadow: 0 20px 60px rgba(180,20,60,0.25);
          gap: 8px;
        }

        .vc-front-heart { font-size: 52px; animation: heartBeat 1.2s ease-in-out infinite; }
        @keyframes heartBeat {
          0%,100% { transform: scale(1); }
          50%      { transform: scale(1.15); }
        }

        .vc-front-title {
          font-family: 'Pacifico', cursive;
          font-size: 22px; color: #e8386d;
        }

        .vc-front-hint {
          font-family: 'Lato', sans-serif;
          font-size: 12px; color: #c0507a;
          font-style: italic; letter-spacing: 0.5px;
        }

        /* ── Back face ── */
        .vc-back {
          background: #fff0f5;
          transform: rotateY(180deg);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border: 2px solid rgba(232,56,109,0.2);
          box-shadow: 0 20px 60px rgba(180,20,60,0.25);
          padding: 28px 28px 24px;
          font-family: 'Lato', sans-serif;
          position: relative;
        }

        .vc-bear {
          font-size: 52px;
          animation: bearBounce 2s ease-in-out infinite;
        }
        @keyframes bearBounce {
          0%,100% { transform: translateY(0) rotate(-4deg); }
          50%      { transform: translateY(-6px) rotate(4deg); }
        }

        .vc-bear.dance {
          animation: dance 0.5s ease-in-out infinite alternate;
        }
        @keyframes dance {
          0%   { transform: rotate(-10deg) scale(1); }
          100% { transform: rotate(10deg) scale(1.1); }
        }

        .vc-message {
          background: linear-gradient(135deg, #fff0f5, #fce8f8);
          border-radius: 12px;
          padding: 10px 14px;
          font-size: 13px; color: #c0507a;
          font-style: italic; font-weight: 700;
          margin: 10px 0 16px;
          border: 1.5px dashed rgba(232,56,109,0.25);
          text-align: center;
          width: 100%;
        }

        .vc-question {
          font-family: 'Pacifico', cursive;
          font-size: 16px; color: #e8386d;
          margin-bottom: 16px; text-align: center;
        }

        .vc-buttons {
          display: flex; gap: 10px;
          justify-content: center;
          position: relative; min-height: 44px;
          width: 100%;
        }

        .vc-btn-yes {
          background: linear-gradient(135deg, #ff6b9d, #e8386d);
          color: white; border: none; border-radius: 50px;
          padding: 10px 26px; font-size: 15px;
          font-family: 'Lato', sans-serif; font-weight: 700;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(232,56,109,0.4);
          transition: box-shadow 0.15s;
        }
        .vc-btn-yes:hover { box-shadow: 0 6px 20px rgba(232,56,109,0.55); }

        .vc-btn-no {
          background: white; color: #d06090;
          border: 2px solid #f0a0c0; border-radius: 50px;
          padding: 8px 18px; font-size: 13px;
          font-family: 'Lato', sans-serif; font-weight: 700;
          cursor: pointer; white-space: nowrap;
          transition: background 0.15s;
        }
        .vc-btn-no:hover { background: #fff0f5; }
        .vc-btn-no-float { position: absolute; z-index: 20; }

        .vc-accepted-sub {
          font-size: 14px; color: #d06090;
          font-weight: 700; text-align: center;
          margin-top: 4px;
        }
        .vc-confetti {
          font-size: 24px; letter-spacing: 8px;
          margin-top: 10px;
          animation: heartBeat 0.8s ease-in-out infinite;
        }
      `}</style>

      <div
        className={`vc-scene ${flipped ? 'flipped' : ''}`}
        onClick={() => {
          if (!flipped) setFlipped(true);
        }}
      >
        <div className="vc-flipper">
          {/* Front */}
          <div className="vc-face vc-front">
            {/* <div className="vc-front-heart">💌</div> */}
            <div className="vc-front-title">To my Poopers</div>
            <img src={Nat_bear} style={{ width: '200px', height: '200px' }} />
            {/* <div className="vc-front-title">Happy Valentine's</div> */}
            <div className="vc-front-hint">click to turn ✦</div>
          </div>

          {/* Back */}
          <div className="vc-face vc-back" ref={cardRef}>
            {!accepted ? (
              <>
                {/* <div className="vc-bear">🐻</div> */}
                <img
                  src={quby_girl}
                  style={{ width: '200px', height: '200px' }}
                />
                <div className="vc-message">
                  ✨ You make every day feel like Valentine's Day. Will you make
                  it official? ✨
                </div>
                <div className="vc-question">Will you be my Valentine? 💝</div>
                <div className="vc-buttons">
                  <button
                    className="vc-btn-yes"
                    style={{ transform: `scale(${yesScale})` }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setAccepted(true);
                    }}
                  >
                    Yes! 💖
                  </button>
                  <button
                    className={`vc-btn-no ${noPos ? 'vc-btn-no-float' : ''}`}
                    style={noPos ? { top: noPos.top, left: noPos.left } : {}}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNo();
                    }}
                  >
                    {noLabel}
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* <div className="vc-bear dance">🥰</div> */}
                <div className="vc-accepted-sub">Woooohoooooo!!!</div>
                <div className="vc-accepted-sub" style={{ marginTop: 6 }}>
                  Happy Valentine's Day! 💝
                </div>
                <div className="vc-confetti">🎊 🌹 🎊</div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
