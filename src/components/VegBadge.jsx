export default function VegBadge({ dietType = 'veg', showLabel = false }) {
  const config = {
    veg: {
      border: 'border-[#15803D]',
      fill: 'bg-[#15803D]',
      text: 'text-[#15803D]',
      label: 'Veg',
      shape: 'dot',
    },
    'non-veg': {
      border: 'border-[#B91C1C]',
      fill: 'text-[#B91C1C]',
      text: 'text-[#B91C1C]',
      label: 'Non-Veg',
      shape: 'triangle',
    },
    egg: {
      border: 'border-[#B45309]',
      fill: 'bg-[#B45309]',
      text: 'text-[#B45309]',
      label: 'Egg',
      shape: 'dot',
    },
  };

  const style = config[dietType] || config.veg;

  return (
    <span
      className="inline-flex items-center gap-1.5"
      title={style.label}
      aria-label={style.label}
    >
      <span
        className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] border-[1.5px] bg-white shrink-0 ${style.border}`}
      >
        {style.shape === 'triangle' ? (
          <svg viewBox="0 0 10 10" className={`w-2.5 h-2.5 fill-current ${style.fill}`}>
            <polygon points="5,1.5 9,8.5 1,8.5" />
          </svg>
        ) : (
          <span className={`w-2 h-2 rounded-full ${style.fill}`} />
        )}
      </span>
      {showLabel && (
        <span className={`text-xs font-semibold ${style.text}`}>{style.label}</span>
      )}
    </span>
  );
}
