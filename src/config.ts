/**
 * CONFIGURAÇÃO GLOBAL DO DRAGONART
 * Altere estas informações para personalizar sua plataforma.
 */
export const CONFIG = {
  // INFORMAÇÕES DA PLATAFORMA
  VERSION: "1.24.0",
  APP_NAME: "DragonArt",
  PLATFORM_NAME: "DragonArt Studio",

  // LINKS DE DOWNLOAD / REDES SOCIAIS / LEGAL
  DOWNLOAD_APK_URL: "https://drive.google.com/uc?export=download&id=1qXtmGOPGSjpTKeaNIrnNFGzHHVTiTnI8",
  INSTAGRAM_URL: "https://www.instagram.com/dragonart_pixel/",
  DISCORD_URL: "https://discord.gg/gFvckFY5",
  PRIVACY_POLICY_URL: "/privacidade.html",

  // CONFIGURAÇÕES DA COMUNIDADE
  MAX_POSTS_PER_PAGE: 20,

  // CONFIGURAÇÕES DO SUPABASE
  SUPABASE_URL: (import.meta as any).env?.VITE_SUPABASE_URL || "https://sggovojcazdfdkjsqzfm.supabase.co",
  SUPABASE_ANON_KEY: (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || "sb_publishable_Xo1KjPVk73oGkAhJ-_nr6g_CNAZ0Ast",

  WEB_URL: typeof window !== "undefined" ? window.location.origin : "",
};
