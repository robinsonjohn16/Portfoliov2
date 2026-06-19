'use client';

export default function RobotIllustration({ className = "w-24 h-24", alt = "AI assistant robot" }) {
  return (
    <img
      src="/robot.png"
      alt={alt}
      className={className}
      draggable={false}
    />
  );
}
