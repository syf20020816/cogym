import { useState } from 'react';
import { MuscleGlyph } from './Icon';

/**
 * 动作两帧动图（PRD 7.1）：
 * 素材来自 free-exercise-db（Unlicense），每动作 0.jpg（起始位）/ 1.jpg（结束位），
 * 两帧 1.2s 交叉淡入淡出模拟动图。素材缺失时回退到肌群线稿。
 * 素材目录约定：public/media/exercises/<exerciseId>/0.jpg | 1.jpg
 */
export default function ExerciseMedia({ exerciseId, muscle, size, width, height }: {
  exerciseId: string; muscle: string; size?: number; width?: number | string; height?: number | string;
}) {
  const w = width ?? size ?? 120;
  const h = height ?? size ?? 120;
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div style={{
        width: w, height: h, borderRadius: 14, color: 'var(--text-3)',
        background: 'var(--elevated)', border: '1px solid var(--line)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <MuscleGlyph muscle={muscle} size={typeof h === 'number' ? h * 0.5 : 48} />
      </div>
    );
  }

  return (
    <div style={{
      position: 'relative', width: w, height: h, borderRadius: 14, overflow: 'hidden',
      background: 'var(--elevated)', border: '1px solid var(--line)', flexShrink: 0,
    }}>
      {[0, 1].map((f) => (
        <img
          key={f}
          src={`/media/exercises/${exerciseId}/${f}.jpg`}
          alt=""
          onError={() => setFailed(true)}
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
            filter: 'grayscale(1) contrast(1.05) brightness(0.92)',
            animation: `frameSwap 1.2s ease-in-out infinite`,
            animationDelay: f === 0 ? '0s' : '0.6s',
            opacity: f === 0 ? 1 : 0,
          }}
        />
      ))}
      <style>{`
        @keyframes frameSwap {
          0%, 42% { opacity: 1; }
          50%, 92% { opacity: 0; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
