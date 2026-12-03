export interface AnimationAudioClip {
  id: string;
  name: string;
  /** Either '/sfx/<id>.mp3', 'idb://<audioId>', or a data:/blob: URL */
  url: string;
  kind: 'sfx' | 'music';
  /** Frame index (0-based) where SFX fires or music starts */
  frameIndex: number;
  volume: number; // 0 to 1
  category?: string;
  duration?: number;
  muted?: boolean;
  loop?: boolean;
  sourceName?: string;
}

export interface ProjectConfig {
  id: string;
  name: string;
  width: number;
  height: number;
  frames?: any[];
  audioClips?: AnimationAudioClip[];
  thumbnail?: string;
  updatedAt?: number;
  fps?: number;
}
