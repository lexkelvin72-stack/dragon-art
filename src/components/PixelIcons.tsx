import React from 'react';

export interface PixelIconProps {
  size?: number;
  className?: string;
}

const BaseStudioSvg: React.FC<{ size: number; className?: string; children: React.ReactNode }> = ({
  size,
  className = '',
  children,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    shapeRendering="geometricPrecision"
  >
    {children}
  </svg>
);

// 1. Lápis Ilustrado Suave
export const PixelPencilIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M16.86 3.49a2.25 2.25 0 0 1 3.18 3.18L7.95 18.76l-4.45 1.27 1.27-4.45L16.86 3.49Z"
      fill="#F5C258"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M15.1 5.25l3.65 3.65 1.29-1.29a2.25 2.25 0 0 0-3.18-3.18l-1.76.82Z"
      fill="#E86A58"
      stroke="#1A1009"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M13.8 6.55l3.65 3.65" stroke="#DCE4EC" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M13.8 6.55l3.65 3.65" stroke="#1A1009" strokeWidth="1.4" strokeLinecap="round" />
    <path
      d="M4.77 15.58l3.18 3.18-4.45 1.27 1.27-4.45Z"
      fill="#F6EAD3"
      stroke="#1A1009"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M3.5 20.03l1.9-.54-.82-.82-.54-.54-.54 1.9Z" fill="#2A1C13" />
  </BaseStudioSvg>
);

// 2. Borracha Suave Bicolor
export const PixelEraserIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M13.8 4.2a2.4 2.4 0 0 1 3.4 0l2.6 2.6a2.4 2.4 0 0 1 0 3.4L11.2 18.8a2.4 2.4 0 0 1-1.7.7H5.6a2 2 0 0 1-1.4-.58l-1-1a2.4 2.4 0 0 1 0-3.4L13.8 4.2Z"
      fill="#F6EAD3"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path
      d="M9.6 8.4l6 6 4.2-4.2a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0L9.6 8.4Z"
      fill="#E86A58"
      stroke="#1A1009"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M11 19.5h9" stroke="#C88A51" strokeWidth="2" strokeLinecap="round" />
  </BaseStudioSvg>
);

// 3. Balde de Tinta Ilustrado
export const PixelBucketIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M6.5 6.5a4.5 4.5 0 0 1 7.2-1.8"
      stroke="#B8C7D9"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M4.3 11.2L11.2 4.3a2 2 0 0 1 2.83 0l5.67 5.67a2 2 0 0 1 0 2.83l-6.9 6.9a2.2 2.2 0 0 1-3.1 0l-5.4-5.4a2.2 2.2 0 0 1 0-3.1Z"
      fill="#C88A51"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M7.2 8.3l8.5 8.5" stroke="#FFF6E3" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
    <path
      d="M19.5 14.2c1.4 1.8 2.2 3.1 2.2 4.1a2.2 2.2 0 1 1-4.4 0c0-1 .8-2.3 2.2-4.1Z"
      fill="#E86A58"
      stroke="#1A1009"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
  </BaseStudioSvg>
);

// 4. Conta-Gotas / Pipeta Suave
export const PixelPipetteIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M14.2 6.8l3 3-7.9 7.9a2 2 0 0 1-1 .54l-3.8.76.76-3.8a2 2 0 0 1 .54-1l7.9-7.9Z"
      fill="#DCE4EC"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M6.2 14.8l4.8-4.8 2.2 2.2-4.8 4.8H6.2v-2.2Z" fill="#62A8E5" />
    <path
      d="M15.8 5.2l1.6-1.6a2.3 2.3 0 0 1 3.25 3.25L19.05 8.45 15.8 5.2Z"
      fill="#E86A58"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M13 5.6l5.4 5.4" stroke="#F5C258" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M13 5.6l5.4 5.4" stroke="#1A1009" strokeWidth="1.2" strokeLinecap="round" />
  </BaseStudioSvg>
);

// 5. Paleta de Artista Orgânica
export const PixelPaletteIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M12 3a9 9 0 0 0-9 9c0 4.97 4.03 9 9 9 1.66 0 2.8-.98 2.8-2.35 0-.62-.24-1.18-.63-1.6-.37-.4-.57-.92-.57-1.45 0-1.22 1-2.2 2.25-2.2H17.5A3.5 3.5 0 0 0 21 9.9C21 5.95 16.97 3 12 3Z"
      fill="#D69B63"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="7.5" cy="10.5" r="1.55" fill="#E86A58" stroke="#1A1009" strokeWidth="1" />
    <circle cx="10.5" cy="7.2" r="1.55" fill="#F5C258" stroke="#1A1009" strokeWidth="1" />
    <circle cx="15" cy="7.8" r="1.55" fill="#5BB56A" stroke="#1A1009" strokeWidth="1" />
    <circle cx="7.8" cy="14.8" r="1.55" fill="#62A8E5" stroke="#1A1009" strokeWidth="1" />
  </BaseStudioSvg>
);

// 6. Amostras / Cores Salvas
export const PixelSwatchesIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <rect x="3" y="3" width="8" height="8" rx="2" fill="#E86A58" stroke="#1A1009" strokeWidth="1.5" />
    <rect x="13" y="3" width="8" height="8" rx="2" fill="#F5C258" stroke="#1A1009" strokeWidth="1.5" />
    <rect x="3" y="13" width="8" height="8" rx="2" fill="#5BB56A" stroke="#1A1009" strokeWidth="1.5" />
    <rect x="13" y="13" width="8" height="8" rx="2" fill="#62A8E5" stroke="#1A1009" strokeWidth="1.5" />
  </BaseStudioSvg>
);

// 7. Formas Geométricas Suaves
export const PixelShapeIcon: React.FC<PixelIconProps & { shapeType?: 'line' | 'rect' | 'circle' | 'rope' | string; shape?: string }> = ({
  size = 20,
  className,
  shapeType,
  shape,
}) => {
  const mode = shapeType || shape || 'rect';
  return (
    <BaseStudioSvg size={size} className={className}>
      {mode === 'line' ? (
        <>
          <line x1="5" y1="19" x2="19" y2="5" stroke="#FFF6E3" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="5" cy="19" r="2.6" fill="#F5C258" stroke="#1A1009" strokeWidth="1.5" />
          <circle cx="19" cy="5" r="2.6" fill="#F5C258" stroke="#1A1009" strokeWidth="1.5" />
        </>
      ) : mode === 'circle' ? (
        <circle
          cx="12"
          cy="12"
          r="8"
          fill="#F5C258"
          fillOpacity="0.25"
          stroke="#F5C258"
          strokeWidth="2.3"
        />
      ) : mode === 'rope' ? (
        <>
          <path
            d="M3.5 16.5C6.5 8 11 6.5 12.5 11.5S17.5 15 20.5 7.5"
            stroke="#F5C258"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="3.8" cy="16.5" r="2.1" fill="#E86A58" stroke="#1A1009" strokeWidth="1.3" />
          <circle cx="20.2" cy="7.5" r="2.1" fill="#E86A58" stroke="#1A1009" strokeWidth="1.3" />
        </>
      ) : (
        <>
          <rect
            x="4.5"
            y="4.5"
            width="15"
            height="15"
            rx="2.5"
            fill="#F5C258"
            fillOpacity="0.2"
            stroke="#F5C258"
            strokeWidth="2.2"
          />
          <circle cx="4.5" cy="4.5" r="1.8" fill="#FFF6E3" />
          <circle cx="19.5" cy="4.5" r="1.8" fill="#FFF6E3" />
          <circle cx="4.5" cy="19.5" r="1.8" fill="#FFF6E3" />
          <circle cx="19.5" cy="19.5" r="1.8" fill="#FFF6E3" />
        </>
      )}
    </BaseStudioSvg>
  );
};

// 8. Seleção Suave (Retângulo, Varinha Mágica, Laço)
export const PixelSelectIcon: React.FC<PixelIconProps & { selectType?: 'rect' | 'magic-wand' | 'lasso' | string; mode?: string }> = ({
  size = 20,
  className,
  selectType,
  mode,
}) => {
  const activeMode = selectType || mode || 'rect';
  return (
    <BaseStudioSvg size={size} className={className}>
      {activeMode === 'magic-wand' ? (
        <>
          <path d="M4.5 19.5L14.5 9.5" stroke="#C88A51" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M12.2 11.8l2.5-2.5" stroke="#FFF6E3" strokeWidth="2.6" strokeLinecap="round" />
          <path
            d="M16.5 3.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1Z"
            fill="#F5C258"
            stroke="#1A1009"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <circle cx="10.5" cy="5.5" r="1.1" fill="#FFF6E3" />
          <circle cx="19" cy="12.5" r="1.1" fill="#F5C258" />
        </>
      ) : activeMode === 'lasso' ? (
        <>
          <ellipse
            cx="12"
            cy="10.5"
            rx="7.5"
            ry="5.8"
            fill="#F5C258"
            fillOpacity="0.16"
            stroke="#F5C258"
            strokeWidth="2.1"
            strokeDasharray="3.2 2.4"
          />
          <circle cx="9" cy="16" r="2" fill="#FFF6E3" stroke="#1A1009" strokeWidth="1.3" />
          <path d="M9 18c-.3 1.4-1.5 2.2-3 2.3" stroke="#F5C258" strokeWidth="2" strokeLinecap="round" />
        </>
      ) : (
        <rect
          x="4"
          y="4"
          width="16"
          height="16"
          rx="2.5"
          fill="#F5C258"
          fillOpacity="0.15"
          stroke="#F5C258"
          strokeWidth="2.2"
          strokeDasharray="3.5 2.8"
        />
      )}
    </BaseStudioSvg>
  );
};

// 9. Texto Tipográfico Limpo
export const PixelTextIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M5 6V4.8A.8.8 0 0 1 5.8 4h12.4a.8.8 0 0 1 .8.8V6"
      stroke="#F5C258"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <line x1="12" y1="4.5" x2="12" y2="19.5" stroke="#FFF6E3" strokeWidth="2.4" strokeLinecap="round" />
    <line x1="8.5" y1="19.5" x2="15.5" y2="19.5" stroke="#F5C258" strokeWidth="2.2" strokeLinecap="round" />
  </BaseStudioSvg>
);

// 10. Efeitos & Brilhos Suaves
export const PixelSparklesIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M11.5 3l1.9 4.8 4.8 1.9-4.8 1.9-1.9 4.8-1.9-4.8-4.8-1.9 4.8-1.9L11.5 3Z"
      fill="#F5C258"
      stroke="#1A1009"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path
      d="M18.2 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z"
      fill="#FFF6E3"
    />
    <circle cx="5.5" cy="17.5" r="1.4" fill="#62A8E5" />
  </BaseStudioSvg>
);

// 11. Gradiente Suave
export const PixelGradientIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <defs>
      <linearGradient id="studioGradIcon" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E86A58" />
        <stop offset="50%" stopColor="#F5C258" />
        <stop offset="100%" stopColor="#FFF6E3" />
      </linearGradient>
    </defs>
    <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" fill="url(#studioGradIcon)" stroke="#1A1009" strokeWidth="1.6" />
  </BaseStudioSvg>
);

// 12. Preenchimento de Contorno
export const PixelContourIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M5 8.5C5 5.5 8.5 4 12.5 4.8c4 .8 6.8 3.5 6.2 7.4-.6 3.9-4.2 7.3-8.5 6.8-4.3-.5-5.2-6.5-5.2-10.5Z"
      fill="#F5C258"
      fillOpacity="0.32"
      stroke="#F5C258"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <circle cx="17.5" cy="6.5" r="2.2" fill="#FFF6E3" stroke="#1A1009" strokeWidth="1.3" />
  </BaseStudioSvg>
);

// 13. Desfoque / Blur (Gota Suave)
export const PixelBlurIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M12 3.5C12 3.5 6 10.2 6 14.3a6 6 0 0 0 12 0C18 10.2 12 3.5 12 3.5Z"
      fill="#62A8E5"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M9.5 14.5a2.8 2.8 0 0 0 2.5 2.5" stroke="#FFF6E3" strokeWidth="1.8" strokeLinecap="round" />
  </BaseStudioSvg>
);

// 14. Mesclar / Smudge (Pincel Macio)
export const PixelSmudgeIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M18.5 4.5a2.2 2.2 0 0 1 1 3.8l-6.6 5.6-2.8-2.8 5.6-6.6a2.2 2.2 0 0 1 2.8 0Z"
      fill="#C88A51"
      stroke="#1A1009"
      strokeWidth="1.5"
    />
    <path
      d="M10.1 11.1c-1.8.2-3.2 1.5-3.4 3.3-.2 1.5-1.2 2.4-2.7 2.8 1.7 1.5 4.5 1.8 6.4.4 1.6-1.2 1.9-3.2.7-4.8l-1-1.7Z"
      fill="#F5C258"
      stroke="#1A1009"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </BaseStudioSvg>
);

// 15. Spray / Aerógrafo Suave
export const PixelSprayIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <rect x="11" y="8" width="8" height="12" rx="2" fill="#B8C7D9" stroke="#1A1009" strokeWidth="1.6" />
    <rect x="13" y="5" width="4" height="3" rx="1" fill="#F5C258" stroke="#1A1009" strokeWidth="1.4" />
    <rect x="12.5" y="11.5" width="5" height="4.5" rx="1" fill="#E86A58" />
    <circle cx="5" cy="6" r="1.2" fill="#F5C258" />
    <circle cx="8.5" cy="5" r="1" fill="#FFF6E3" />
    <circle cx="6" cy="9.5" r="1.2" fill="#E86A58" />
    <circle cx="9" cy="8.2" r="1" fill="#F5C258" />
    <circle cx="4.5" cy="13" r="1" fill="#62A8E5" />
  </BaseStudioSvg>
);

// 16. Clarear / Sol Suave
export const PixelSunIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <circle cx="12" cy="12" r="4.5" fill="#F5C258" stroke="#1A1009" strokeWidth="1.5" />
    <path
      d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"
      stroke="#F5C258"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </BaseStudioSvg>
);

// 17. Escurecer / Lua Suave
export const PixelMoonIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M19.5 14.5A7.8 7.8 0 0 1 9.5 4.5a7.8 7.8 0 1 0 10 10Z"
      fill="#F5C258"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </BaseStudioSvg>
);

// 18. Tilemap 3x3
export const PixelTilemapIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <rect x="3.5" y="3.5" width="7.2" height="7.2" rx="1.6" fill="#C88A51" stroke="#1A1009" strokeWidth="1.4" />
    <rect x="13.3" y="3.5" width="7.2" height="7.2" rx="1.6" fill="#5BB56A" stroke="#1A1009" strokeWidth="1.4" />
    <rect x="3.5" y="13.3" width="7.2" height="7.2" rx="1.6" fill="#5BB56A" stroke="#1A1009" strokeWidth="1.4" />
    <rect x="13.3" y="13.3" width="7.2" height="7.2" rx="1.6" fill="#F5C258" stroke="#1A1009" strokeWidth="1.4" />
  </BaseStudioSvg>
);

// 19. Câmera / Timelapse Suave
export const PixelVideoIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <rect x="2.5" y="6" width="13" height="12" rx="2.5" fill="#C88A51" stroke="#1A1009" strokeWidth="1.6" />
    <path
      d="M15.5 10l5-2.8v9.6l-5-2.8V10Z"
      fill="#F5C258"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="8" cy="12" r="2.6" fill="#62A8E5" stroke="#1A1009" strokeWidth="1.2" />
    <circle cx="12.6" cy="8.8" r="1" fill="#E86A58" />
  </BaseStudioSvg>
);

// 20. Menu Grade de Ferramentas
export const PixelGridMenuIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <circle cx="6" cy="6" r="2" fill="#F5C258" />
    <circle cx="12" cy="6" r="2" fill="#E86A58" />
    <circle cx="18" cy="6" r="2" fill="#5BB56A" />
    <circle cx="6" cy="12" r="2" fill="#62A8E5" />
    <circle cx="12" cy="12" r="2" fill="#FFF6E3" />
    <circle cx="18" cy="12" r="2" fill="#F5C258" />
    <circle cx="6" cy="18" r="2" fill="#C88A51" />
    <circle cx="12" cy="18" r="2" fill="#B583E6" />
    <circle cx="18" cy="18" r="2" fill="#5BB56A" />
  </BaseStudioSvg>
);

// 21. Mão / Mover Folha
export const PixelHandIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M8.5 11V5.5a1.4 1.4 0 0 1 2.8 0V10m0-5.5a1.4 1.4 0 0 1 2.8 0V10m0-4.2a1.4 1.4 0 0 1 2.8 0V11m0-2.5a1.4 1.4 0 0 1 2.6.8v4.7a6.5 6.5 0 0 1-6.5 6.5h-1.8a6.2 6.2 0 0 1-5.2-2.8l-2.1-3.3a1.5 1.5 0 0 1 2.4-1.8l2.2 2V6.8a1.4 1.4 0 0 1 2.8 0V11Z"
      fill="#F6EAD3"
      stroke="#1A1009"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </BaseStudioSvg>
);

// 22. Lixeira Limpa
export const PixelTrashIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path d="M4.5 6.5h15" stroke="#B8C7D9" strokeWidth="2" strokeLinecap="round" />
    <path d="M9.5 4h5" stroke="#F5C258" strokeWidth="2" strokeLinecap="round" />
    <path
      d="M6.5 6.5l1 12.5a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8l1-12.5H6.5Z"
      fill="#C88A51"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <line x1="10" y1="10" x2="10" y2="17" stroke="#1A1009" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="14" y1="10" x2="14" y2="17" stroke="#1A1009" strokeWidth="1.5" strokeLinecap="round" />
  </BaseStudioSvg>
);

// 23. Lupa Zoom In (+)
export const PixelZoomInIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <circle cx="10.5" cy="10.5" r="6.5" fill="#62A8E5" fillOpacity="0.3" stroke="#F5C258" strokeWidth="2" />
    <line x1="15.3" y1="15.3" x2="20" y2="20" stroke="#C88A51" strokeWidth="2.6" strokeLinecap="round" />
    <line x1="10.5" y1="7.8" x2="10.5" y2="13.2" stroke="#FFF6E3" strokeWidth="2" strokeLinecap="round" />
    <line x1="7.8" y1="10.5" x2="13.2" y2="10.5" stroke="#FFF6E3" strokeWidth="2" strokeLinecap="round" />
  </BaseStudioSvg>
);

// 24. Lupa Zoom Out (-)
export const PixelZoomOutIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <circle cx="10.5" cy="10.5" r="6.5" fill="#62A8E5" fillOpacity="0.3" stroke="#F5C258" strokeWidth="2" />
    <line x1="15.3" y1="15.3" x2="20" y2="20" stroke="#C88A51" strokeWidth="2.6" strokeLinecap="round" />
    <line x1="7.8" y1="10.5" x2="13.2" y2="10.5" stroke="#FFF6E3" strokeWidth="2" strokeLinecap="round" />
  </BaseStudioSvg>
);

// 25. Enquadrar / Centralizar
export const PixelMaximizeIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M4 9V5.5A1.5 1.5 0 0 1 5.5 4H9M15 4h3.5A1.5 1.5 0 0 1 20 5.5V9M20 15v3.5a1.5 1.5 0 0 1-1.5 1.5H15M9 20H5.5A1.5 1.5 0 0 1 4 18.5V15"
      stroke="#F5C258"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <rect x="9" y="9" width="6" height="6" rx="1.5" fill="#FFF6E3" />
  </BaseStudioSvg>
);

// 26. Simetria / Espelhamento
export const PixelSymmetryIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <line x1="12" y1="3" x2="12" y2="21" stroke="#F5C258" strokeWidth="2" strokeDasharray="2.5 2.5" strokeLinecap="round" />
    <path d="M9.2 6.5L3.5 12l5.7 5.5V6.5Z" fill="#E86A58" stroke="#1A1009" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M14.8 6.5L20.5 12l-5.7 5.5V6.5Z" fill="#62A8E5" stroke="#1A1009" strokeWidth="1.4" strokeLinejoin="round" />
  </BaseStudioSvg>
);

// 27. Olho Aberto
export const PixelEyeIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"
      fill="#FFF6E3"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="3.2" fill="#62A8E5" stroke="#1A1009" strokeWidth="1.2" />
    <circle cx="12" cy="12" r="1.3" fill="#1A1009" />
  </BaseStudioSvg>
);

// 28. Olho Fechado / Oculto
export const PixelEyeOffIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z"
      fill="#C2A57A"
      fillOpacity="0.45"
      stroke="#9C8262"
      strokeWidth="1.6"
    />
    <line x1="4.5" y1="19.5" x2="19.5" y2="4.5" stroke="#E86A58" strokeWidth="2.4" strokeLinecap="round" />
  </BaseStudioSvg>
);

// 29. Casa / Início
export const PixelHomeIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M4.5 10.5L12 4l7.5 6.5V19a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19v-8.5Z"
      fill="#F6EAD3"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <path d="M2.8 11.2L12 3.3l9.2 7.9" stroke="#E86A58" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="9.8" y="13.5" width="4.4" height="7" rx="1" fill="#C88A51" stroke="#1A1009" strokeWidth="1.3" />
  </BaseStudioSvg>
);

// 30. Desfazer (Undo)
export const PixelUndoIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path d="M9 7L4.5 11.5 9 16" stroke="#F5C258" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <path
      d="M5 11.5h9a5 5 0 0 1 0 10h-2"
      stroke="#F5C258"
      strokeWidth="2.3"
      strokeLinecap="round"
    />
  </BaseStudioSvg>
);

// 31. Refazer (Redo)
export const PixelRedoIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path d="M15 7l4.5 4.5L15 16" stroke="#F5C258" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <path
      d="M19 11.5h-9a5 5 0 0 0 0 10h2"
      stroke="#F5C258"
      strokeWidth="2.3"
      strokeLinecap="round"
    />
  </BaseStudioSvg>
);

// 32. Camadas Suaves
export const PixelLayersIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path d="M3.5 16.5L12 20.5l8.5-4" stroke="#B8C7D9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3.5 12.5L12 16.5l8.5-4" stroke="#C88A51" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path
      d="M12 4L3.5 8.2 12 12.4 20.5 8.2 12 4Z"
      fill="#F5C258"
      stroke="#1A1009"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </BaseStudioSvg>
);

// 33. Linha do Tempo / Quadros
export const PixelFramesIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" fill="#C88A51" stroke="#1A1009" strokeWidth="1.6" />
    <rect x="7.5" y="7" width="9" height="10" rx="1.2" fill="#FFF6E3" stroke="#1A1009" strokeWidth="1.3" />
    <circle cx="5" cy="8" r="1" fill="#FFF6E3" />
    <circle cx="5" cy="12" r="1" fill="#FFF6E3" />
    <circle cx="5" cy="16" r="1" fill="#FFF6E3" />
    <circle cx="19" cy="8" r="1" fill="#FFF6E3" />
    <circle cx="19" cy="12" r="1" fill="#FFF6E3" />
    <circle cx="19" cy="16" r="1" fill="#FFF6E3" />
  </BaseStudioSvg>
);

// 34. Play Suave
export const PixelPlayIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M7 5.2a1.2 1.2 0 0 1 1.85-1l10.2 6.8a1.2 1.2 0 0 1 0 2l-10.2 6.8A1.2 1.2 0 0 1 7 18.8V5.2Z"
      fill="#5BB56A"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </BaseStudioSvg>
);

// 35. Pause Suave
export const PixelPauseIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <rect x="6" y="4.5" width="4.5" height="15" rx="1.5" fill="#F5C258" stroke="#1A1009" strokeWidth="1.5" />
    <rect x="13.5" y="4.5" width="4.5" height="15" rx="1.5" fill="#F5C258" stroke="#1A1009" strokeWidth="1.5" />
  </BaseStudioSvg>
);

// 36. Grade / Malha
export const PixelGridIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" stroke="#F5C258" strokeWidth="2" />
    <line x1="9.2" y1="4" x2="9.2" y2="20" stroke="#FFF6E3" strokeOpacity="0.8" strokeWidth="1.5" />
    <line x1="14.8" y1="4" x2="14.8" y2="20" stroke="#FFF6E3" strokeOpacity="0.8" strokeWidth="1.5" />
    <line x1="4" y1="9.2" x2="20" y2="9.2" stroke="#FFF6E3" strokeOpacity="0.8" strokeWidth="1.5" />
    <line x1="4" y1="14.8" x2="20" y2="14.8" stroke="#FFF6E3" strokeOpacity="0.8" strokeWidth="1.5" />
  </BaseStudioSvg>
);

// 37. Cubo 3D Suave
export const PixelCube3DIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path d="M12 3L4 7.5v9L12 21l8-4.5v-9L12 3Z" fill="#C88A51" stroke="#1A1009" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M12 3L4 7.5 12 12l8-4.5L12 3Z" fill="#FFF6E3" stroke="#1A1009" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M12 12v9l-8-4.5v-9L12 12Z" fill="#F5C258" stroke="#1A1009" strokeWidth="1.4" strokeLinejoin="round" />
  </BaseStudioSvg>
);

// 38. Bússola / Guias
export const PixelCompassIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <circle cx="12" cy="12" r="8.5" fill="#FFF6E3" stroke="#F5C258" strokeWidth="2" />
    <polygon points="15.8,8.2 13.4,13.4 8.2,15.8 10.6,10.6" fill="#E86A58" stroke="#1A1009" strokeWidth="1" />
    <circle cx="12" cy="12" r="1.3" fill="#1A1009" />
  </BaseStudioSvg>
);

// 39. Foto / Imagem de Referência
export const PixelImageRefIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <rect x="3" y="4" width="18" height="16" rx="2.5" fill="#62A8E5" stroke="#1A1009" strokeWidth="1.6" />
    <circle cx="8.5" cy="9" r="2" fill="#F5C258" />
    <path
      d="M3.5 17.5l5.2-5 3.8 3.5 3-2.8 4.8 4.3v.8a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5v-.8Z"
      fill="#5BB56A"
      stroke="#1A1009"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
  </BaseStudioSvg>
);

// 40. Engrenagem / Ajustes Suave
export const PixelSettingsIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z"
      fill="#F5C258"
      stroke="#1A1009"
      strokeWidth="1.5"
    />
    <path
      d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
      stroke="#DCE4EC"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="2.5" fill="#F5C258" />
  </BaseStudioSvg>
);

// 41. Livro / Guia de Dicas
export const PixelBookTipsIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M3 5.5A2.5 2.5 0 0 1 5.5 3H11a2 2 0 0 1 1 .27A2 2 0 0 1 13 3h5.5A2.5 2.5 0 0 1 21 5.5v12A1.5 1.5 0 0 1 19.5 19H13a2 2 0 0 0-1 .27A2 2 0 0 0 11 19H4.5A1.5 1.5 0 0 1 3 17.5v-12Z"
      fill="#F6EAD3"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <line x1="12" y1="4" x2="12" y2="19" stroke="#C88A51" strokeWidth="1.8" />
    <line x1="6" y1="8" x2="9.5" y2="8" stroke="#E86A58" strokeWidth="1.6" strokeLinecap="round" />
    <line x1="6" y1="11.5" x2="9.5" y2="11.5" stroke="#9C6334" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="14.5" y1="8" x2="18" y2="8" stroke="#9C6334" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="14.5" y1="11.5" x2="18" y2="11.5" stroke="#9C6334" strokeWidth="1.5" strokeLinecap="round" />
  </BaseStudioSvg>
);

// 42. Salvar / Exportar
export const PixelSaveIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M5 3.5h11.2L20.5 7.8V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5Z"
      fill="#62A8E5"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <rect x="7" y="3.5" width="7.5" height="5" rx="1" fill="#FFF6E3" stroke="#1A1009" strokeWidth="1.2" />
    <rect x="6.5" y="12.5" width="11" height="8" rx="1.2" fill="#FFF6E3" stroke="#1A1009" strokeWidth="1.2" />
  </BaseStudioSvg>
);

// 43. Monitor / Modo Desktop
export const PixelMonitorIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <rect x="2.5" y="4" width="19" height="12.5" rx="2.2" fill="#354866" stroke="#F5C258" strokeWidth="1.8" />
    <line x1="12" y1="16.8" x2="12" y2="20" stroke="#DCE4EC" strokeWidth="2" />
    <line x1="8" y1="20" x2="16" y2="20" stroke="#F5C258" strokeWidth="2" strokeLinecap="round" />
  </BaseStudioSvg>
);

// 44. Coroa
export const PixelCrownIcon: React.FC<PixelIconProps> = ({ size = 20, className }) => (
  <BaseStudioSvg size={size} className={className}>
    <path
      d="M3.5 18.5h17l1-11-5 3.8L12 5l-4.5 6.3-5-3.8 1 11Z"
      fill="#F5C258"
      stroke="#1A1009"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="14" r="1.4" fill="#E86A58" />
  </BaseStudioSvg>
);
