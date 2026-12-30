'use client';

import type { QueueItem } from '@/lib/catalog';
import { memo, type ReactNode, type RefObject, useCallback, useLayoutEffect, useRef } from 'react';
import { useRouter, useText } from '@/i18n/navigation';
import { defineText } from '@/i18n/text';
import { toast } from 'sonner';
import { smallThumbOf } from '@/lib/thumb';
import { FadeImage } from './fade-image';
import { FavoriteButton } from './favorite-button';
import { Bars } from './now-playing';
import { usePlayer } from './player/player-provider';
import { PENDING } from './player/player-rules';
import { usePreload } from './player/use-preload';
import { Marquee } from './marquee';
import { Icon } from './icon';
import { ICON_SM } from './button-styles';
import { EAGER_IMAGES, IMAGE_SIZES } from '@/lib/image-sizes';
import { useVoiceNames } from '@/components/voice-names';
import { SongTitleText, useProducerName, useSongTitle } from '@/components/display-names';

/** 棚で縦に詰める行の数 */
const SHELF_ROWS = 4;

/**
 * 小さなサムネイルと曲名を詰めて並べる一覧。押すとその曲のボカロPの画面へ移り、その曲から流す
 * （YouTube Music・Amazon Music でアルバムに移るのと同じ）。iPhone は押した瞬間の操作の中で再生を始めないと
 * 音が出ないので、ここでその1曲を流し始め、順番待ちはボカロPの画面に着いてからその人の曲に差し替える
 */
export function SongList({
  songs,
  columns,
  onOpen,
  className = 'grid gap-1',
}: {
  songs: QueueItem[];
  columns?: boolean;
  /** 曲を押したときの動き。渡さなければ、その曲のボカロPの画面へ移る（useOpenSong） */
  onOpen?: (index: number) => void;
  /** 棚に入れないときの並べ方 */
  className?: string;
}) {
  const open = useOpenSong();
  return (
    <div
      className={
        columns ? 'grid snap-start auto-cols-songs grid-flow-col gap-x-6 gap-y-1' : className
      }
      // 棚では4行ずつ縦に詰めて横へ流す。曲が少ないときは、その数だけの行にして隙間を作らない
      style={
        columns
          ? { gridTemplateRows: `repeat(${Math.min(SHELF_ROWS, songs.length)}, auto)` }
          : undefined
      }
    >
      {songs.map((song, i) => (
        <SongItem
          key={song.songId}
          song={song}
          // 最初の列は画面に入った時点で見えるので、遅延読み込みにしない
          eager={i < EAGER_IMAGES}
          onOpen={() => (onOpen ? onOpen(i) : open(song))}
        />
      ))}
    </div>
  );
}

/**
 * 一覧の1曲。サムネイル・曲名・ボカロPと歌声・ハート。流している曲は地の色を変え、曲名の横に音の棒を出す。
 * handle はハートの右に置く部品（お気に入りの曲の並べ替えの取っ手）、meta は曲名の右に添える字（トップのきょうの日付の曲の年）。
 * 曲の行はどこでもこの部品を使い、行を書き起こさない（写すと表紙の角などが少しずつずれた）
 */
export function SongItem({
  song,
  eager = false,
  onOpen,
  handle,
  meta,
  favorite = true,
}: {
  song: QueueItem;
  eager?: boolean;
  onOpen: () => void;
  handle?: ReactNode;
  meta?: ReactNode;
  /** お気に入りのハートを置くか。次に流れる曲の板では置かない（流している曲は再生の帯のハートで入れる） */
  favorite?: boolean;
}) {
  const { current, playing, skipsNiconico } = usePlayer();
  const active = current?.songId === song.songId;
  const row = useRef<HTMLDivElement>(null);
  // ニコニコの曲は、行が見えているあいだ埋め込みを先に読み込んでおく（iPad・iPhone だけ）
  usePreload(row, song.videoId);
  // 呼ぶ側は押したときの動きを描くたびに作り直すので、中身（SongItemRow）には変わらない関数を渡し、押したときに最新のものを呼ぶ
  const latest = useRef(onOpen);
  useLayoutEffect(() => {
    latest.current = onOpen;
  }, [onOpen]);
  const openLatest = useCallback(() => latest.current(), []);
  return (
    <SongItemRow
      row={row}
      song={song}
      eager={eager}
      active={active}
      playing={active && playing}
      noAutoplay={skipsNiconico && song.service === 'niconico'}
      onOpen={openLatest}
      handle={handle}
      meta={meta}
      favorite={favorite}
    />
  );
}

/**
 * SongItem の中身。渡す値が変わった行だけを描き直す（memo）。プレイヤーの状態を読む SongItem は曲が替わるたびに全部の行で
 * 呼ばれるので、中身まで描くと、曲の多い一覧（お気に入りの曲など）で押してから反応するまでが遅くなった（2026-12-30）
 */
const SongItemRow = memo(function SongItemRow({
  row,
  song,
  eager,
  active,
  playing,
  noAutoplay,
  onOpen,
  handle,
  meta,
  favorite,
}: {
  row: RefObject<HTMLDivElement | null>;
  song: QueueItem;
  eager: boolean;
  active: boolean;
  /** 流している曲で、いま鳴っているか。ほかの行ではいつも false */
  playing: boolean;
  noAutoplay: boolean;
  onOpen: () => void;
  handle: ReactNode;
  meta: ReactNode;
  favorite: boolean;
}) {
  const voices = useVoiceNames();
  const producerName = useProducerName();
  const title = useSongTitle()(song);
  return (
    <div
      ref={row}
      data-preload={song.service === 'niconico' ? song.videoId : undefined}
      className={`group song-row song-row-cover flex min-w-0 snap-start items-center rounded-md border pr-1 transition-colors duration-react ${active ? 'border-line/60 bg-glass' : 'border-transparent hover:bg-hover'}`}
    >
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-3 p-1.5 text-left transition duration-react active:scale-98"
      >
        <FadeImage
          src={smallThumbOf(song)}
          alt=""
          loading={eager ? 'eager' : 'lazy'}
          width={IMAGE_SIZES.thumb.width}
          height={IMAGE_SIZES.thumb.height}
          className="aspect-video shrink-0 rounded object-cover"
        />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 text-sm font-bold">
            <Marquee active={active} text={title.main}>
              <SongTitleText song={song} />
            </Marquee>
            {active && <Bars playing={playing} />}
          </span>
          <span className="block truncate text-xs text-muted">
            {producerName(song.producerId, song.producerName)}
            {song.vocalists && ` ・ ${voices.text(song.vocalists)}`}
          </span>
        </span>
        {meta}
      </button>
      {noAutoplay && <NoAutoplay />}
      {favorite && <FavoriteButton song={song} quiet />}
      {handle}
    </div>
  );
});

/** 曲を押したときの動き。その1曲を流し始めてから、その曲のボカロPの画面へ移る（SongList の説明のとおり） */
export function useOpenSong() {
  const { playQueue } = usePlayer();
  const router = useRouter();
  return (song: QueueItem) => {
    playQueue([song], 0, PENDING);
    router.push(`/producers/${song.producerId}`);
  };
}

/**
 * 連続再生では飛ばす曲の印（iPad の Safari で、このタブでニコニコの曲が止められたあとのニコニコの曲）。
 * 押せば流れるので、行は薄くしない。薄い行は「再生できない曲」の見た目と同じになる。
 * 印だけでは意味が読めないので、押すと一文で知らせる。飛ばさないブラウザ（iPad の Brave など）もあるので「Safari」とは書かない
 */
const TEXT = defineText({
  ja: { noAutoplay: 'このブラウザでは、この曲は連続再生されません' },
  en: { noAutoplay: "This browser won't play this song automatically" },
});

export function NoAutoplay() {
  const t = useText(TEXT);
  return (
    <button
      type="button"
      onClick={() => toast(t.noAutoplay)}
      aria-label={t.noAutoplay}
      className={`${ICON_SM} grid text-muted`}
    >
      <Icon name="repeatOff" className="size-4" />
    </button>
  );
}

/** 曲の行の仮の形。読み込むあいだ、曲の行と同じ高さで場所を取っておく（ラジオの画面・お気に入りのボカロPの新曲） */
export function SkeletonRows({ count }: { count: number }) {
  return Array.from({ length: count }, (_, i) => (
    <div key={i} aria-hidden className="flex items-center gap-3 p-1.5">
      <span className="aspect-video w-thumb shrink-0 animate-pulse rounded bg-surface" />
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="h-3.5 w-2/3 animate-pulse rounded bg-surface" />
        <span className="h-3 w-1/2 animate-pulse rounded bg-surface/70" />
      </span>
    </div>
  ));
}
