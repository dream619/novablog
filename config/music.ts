export interface PlaylistTrack {
  title: string;
  artist: string;
  src: string;
  coverGradient: string;
  durationLabel?: string;
}

export const playlist: PlaylistTrack[] = [
  {
    title: 'MI RESPIRAR',
    artist: 'SoundHelix',
    src: 'https://music.163.com/song/media/outer/url?id=3365998210.mp3',
    coverGradient: 'linear-gradient(135deg, rgba(15,118,110,0.95), rgba(212,165,93,0.88))',
    durationLabel: '6:13',
  }
];
