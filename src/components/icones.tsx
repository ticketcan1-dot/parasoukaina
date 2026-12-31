type Props = { className?: string };

const trait = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

export const IconeRecherche = ({ className = "size-5" }: Props) => (
  <svg {...trait} className={className}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
);
export const IconePanier = ({ className = "size-6" }: Props) => (
  <svg {...trait} className={className}><path d="M5 9h14l-1.2 10.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3z" /><path d="M8.5 9V7a3.5 3.5 0 0 1 7 0v2" /></svg>
);
export const IconeMenu = ({ className = "size-6" }: Props) => (
  <svg {...trait} className={className}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
export const IconeFermer = ({ className = "size-6" }: Props) => (
  <svg {...trait} className={className}><path d="m6 6 12 12M18 6 6 18" /></svg>
);
export const IconePlus = ({ className = "size-5" }: Props) => (
  <svg {...trait} strokeWidth={2} className={className}><path d="M12 5v14M5 12h14" /></svg>
);
export const IconeSuite = ({ className = "size-5" }: Props) => (
  <svg {...trait} className={className}><path d="m9 5 7 7-7 7" /></svg>
);
export const IconeMoins = ({ className = "size-5" }: Props) => (
  <svg {...trait} strokeWidth={2} className={className}><path d="M5 12h14" /></svg>
);
export const IconeCoche = ({ className = "size-5" }: Props) => (
  <svg {...trait} strokeWidth={2} className={className}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
export const IconeCloche = ({ className = "size-6" }: Props) => (
  <svg {...trait} className={className}><path d="M6 16.5V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500a2.200 2.200 0 0 0 4 0" /></svg>
);
export const IconeWhatsApp = ({ className = "size-5" }: Props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className={className}>
    <path d="M12 2a9.9 9.9 0 0 0-8.5 15L2 22l5.2-1.4A9.9 9.9 0 1 0 12 2m0 18a8 8 0 0 1-4.2-1.2l-.3-.2-3 .8.8-3-.2-.3A8 8 0 1 1 12 20m4.5-6c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.200c0 1.300.9 2.500 1.100 2.700a10.400 10.400 0 0 0 4 3.500c1.500.6 2 .7 2.800.6.500-.1 1.500-.6 1.700-1.200s.2-1.100.1-1.200z" />
  </svg>
);
