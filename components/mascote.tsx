export function Mascote({ tam = 160, piscando = false, decorativo = false }: { tam?: number; piscando?: boolean; decorativo?: boolean }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 120 120" className="shrink-0" {...(decorativo ? { "aria-hidden": true } : { role: "img", "aria-label": "Sabi, o polvo mascote do Saber Fácil" })}>
      <g stroke="#1AA6AB" strokeWidth="11" strokeLinecap="round" fill="none">
        <path d="M40 74 C34 92 26 98 18 94" /><path d="M52 80 C51 98 46 106 37 107" /><path d="M68 80 C69 98 74 106 83 107" /><path d="M80 74 C86 92 94 98 102 94" />
      </g>
      <path d="M60 20 C86 20 98 40 98 59 C98 77 82 87 60 87 C38 87 22 77 22 59 C22 40 34 20 60 20 Z" fill="#2CC3C8" />
      <ellipse cx="44" cy="36" rx="9" ry="5" fill="#7FDDE0" transform="rotate(-30 44 36)" />
      <ellipse cx="47" cy="55" rx="7.5" ry="8.5" fill="#fff" /><ellipse cx="73" cy="55" rx="7.5" ry="8.5" fill="#fff" />
      {piscando ? <path d="M41 56 Q47 51 53 56 M67 56 Q73 51 79 56" stroke="#102A2E" strokeWidth="3" strokeLinecap="round" fill="none" /> : (
        <g><circle cx="48.5" cy="56.5" r="4.4" fill="#102A2E" /><circle cx="74.5" cy="56.5" r="4.4" fill="#102A2E" /><circle cx="50" cy="54.5" r="1.5" fill="#fff" /><circle cx="76" cy="54.5" r="1.5" fill="#fff" /></g>
      )}
      <path d="M52 68 Q60 76 68 68" stroke="#102A2E" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      <g transform="rotate(-10 60 20)">
        <path d="M45 19 v8 q15 7 30 0 v-8 l-15 6z" fill="#102A2E" /><polygon points="60,5 87,15 60,25 33,15" fill="#102A2E" />
        <path d="M84 16 v12" stroke="#FFC23D" strokeWidth="2.6" strokeLinecap="round" /><circle cx="84" cy="29.5" r="3.2" fill="#FFC23D" />
      </g>
    </svg>
  );
}
