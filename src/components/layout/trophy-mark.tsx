/** Marca do Platinador: cálice com losango, desenho original (sem arte de jogos). */
export function TrophyMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 2.5l2 2.5-2 2.5-2-2.5z" />
      <path d="M7 9h10v2.5a5 5 0 0 1-10 0z" />
      <path d="M7 10H4.5a2.5 2.5 0 0 0 2.6 3M17 10h2.5a2.5 2.5 0 0 1-2.6 3" />
      <path d="M12 16.5V19M8.5 21.5h7l-1-2.5h-5z" />
    </svg>
  );
}
