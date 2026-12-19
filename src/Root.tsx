import React from 'react';
import {CalculateMetadataFunction, Composition, staticFile} from 'remotion';
import {getAudioDurationInSeconds} from '@remotion/media-utils';
import {Shorts, Beat} from './Shorts';

type ShortsProps = {beats?: Beat[]; loop?: boolean};
import {Bedah, BedahProps, audioSrcOf, totalFrames} from './compositions/Bedah';
import {KACAMATA_BEATS, KACAMATA_META, KACAMATA_PILIHAN} from './kacamata';
import {CEGUKAN_BEATS, CEGUKAN_META} from './cegukan';
import {MAGNET_BEATS, MAGNET_META} from './magnet';

export const DEFAULT_BEATS: Beat[] = [
  {text: 'PRODUK', subtext: 'Yang kamu pakai setiap hari', duration_frames: 90},
  {text: 'FISIKA', subtext: 'Di balik yang kelihatan sederhana', duration_frames: 90},
  {text: 'DESAIN', subtext: 'Bukan sulap, tapi logika', duration_frames: 90},
];

const sumBeats = (beats: Beat[]) => beats.reduce((a, b) => a + (b.duration_frames || 90), 0);

// Durasi tiap scene ngikut panjang audio asli (kalau with_audio = true),
// kalau nggak ya pakai estimasi dari jumlah kata VO.
// Path audio WAJIB lewat audioSrcOf supaya topik tidak saling menimpa file.
const calcBedah: CalculateMetadataFunction<BedahProps> = async ({props}) => {
  const fps = props.meta.fps;
  let beats = props.beats;
  if (props.meta.with_audio) {
    beats = await Promise.all(
      props.beats.map(async (b) => {
        const src = audioSrcOf(b, props.meta);
        if (!src) return b;
        try {
          const sec = await getAudioDurationInSeconds(staticFile(src));
          return {...b, audio_duration_frames: Math.ceil(sec * fps)};
        } catch {
          return b;
        }
      }),
    );
  }
  return {durationInFrames: totalFrames(beats, fps), props: {...props, beats}};
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Shorts"
        component={Shorts}
        durationInFrames={sumBeats(DEFAULT_BEATS)}
        defaultProps={{beats: DEFAULT_BEATS, loop: false}}
        calculateMetadata={({props}: {props: ShortsProps}) => ({durationInFrames: sumBeats(props.beats || DEFAULT_BEATS)})}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="Kacamata"
        component={Bedah}
        durationInFrames={totalFrames(KACAMATA_BEATS, KACAMATA_META.fps)}
        fps={KACAMATA_META.fps}
        width={1080}
        height={1920}
        defaultProps={{meta: KACAMATA_META, beats: KACAMATA_BEATS, pilihan_kita: KACAMATA_PILIHAN}}
        calculateMetadata={calcBedah}
      />
      <Composition
        id="Cegukan"
        component={Bedah}
        durationInFrames={totalFrames(CEGUKAN_BEATS, CEGUKAN_META.fps)}
        fps={CEGUKAN_META.fps}
        width={1080}
        height={1920}
        defaultProps={{meta: CEGUKAN_META, beats: CEGUKAN_BEATS}}
        calculateMetadata={calcBedah}
      />
      <Composition
        id="Magnet"
        component={Bedah}
        durationInFrames={totalFrames(MAGNET_BEATS, MAGNET_META.fps)}
        fps={MAGNET_META.fps}
        width={1080}
        height={1920}
        defaultProps={{meta: MAGNET_META, beats: MAGNET_BEATS}}
        calculateMetadata={calcBedah}
      />
    </>
  );
};