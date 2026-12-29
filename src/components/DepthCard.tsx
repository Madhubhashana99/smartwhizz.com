import { useCallback, useRef } from 'react';
import type { ReactNode, MouseEvent } from 'react';

interface DepthCardProps {
  enabled3D: boolean;
  className?: string;
  children: ReactNode;
  intensity?: number;
}

export function DepthCard({
  enabled3D,
  className = '',
  children,
  intensity = 6,
}: DepthCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (!enabled3D || !cardRef.current) return;
      if (window.matchMedia?.('(hover: none)').matches) return;
      const rect = cardRef.current.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      const rx = (-py * intensity).toFixed(2);
      const ry = (px * intensity).toFixed(2);
      cardRef.current.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(6px)`;
    },
    [enabled3D, intensity],
  );

  const handleLeave = useCallback(() => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = 'rotateX(0deg) rotateY(0deg) translateZ(0px)';
  }, []);

  return (
    <div className="depth-perspective h-full">
      <div
        ref={cardRef}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className={`depth-card h-full ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
