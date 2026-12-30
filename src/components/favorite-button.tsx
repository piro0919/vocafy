'use client';

import { useProducerName, useSongTitle } from '@/components/display-names';
import type { QueueItem } from '@/lib/catalog';
import { type FavoriteProducer, useFavoriteProducers, useFavorites } from '@/lib/favorites';
import { type CSSProperties, useState } from 'react';
import { Icon } from './icon';
import { ICON, ICON_SM } from './button-styles';
import { defineText } from '@/i18n/text';
import { useText } from '@/i18n/navigation';

const TEXT = defineText({
  ja: {
    add: (name: string) => `${name}をお気に入りに入れる`,
    remove: (name: string) => `${name}をお気に入りから外す`,
  },
  en: {
    add: (name: string) => `Add ${name} to Favorites`,
    remove: (name: string) => `Remove ${name} from Favorites`,
  },
});

/**
 * 舞い散る音符。向き（度。0 が真上）と傾きと形。ハートの周りに6つ、一周に等しく散らし、八分音符と連桁の音符を交互に置く。輪を重ねていたころは6つでは派手すぎて3つに減らしたが、輪を外したので一周に戻した。
 * 点を散らすだけだと、どのサイトにもある「いいね」の動きでボカロらしさが無かった（2026-10-09）
 */
const NOTES = [
  { angle: 0, tilt: 8, beamed: true },
  { angle: 60, tilt: 12, beamed: false },
  { angle: 120, tilt: -8, beamed: true },
  { angle: 180, tilt: 10, beamed: false },
  { angle: 240, tilt: -10, beamed: true },
  { angle: 300, tilt: -12, beamed: false },
];

/** 12px の音符。beamed なら連桁の2つ（♫）、でなければ八分音符（♪） */
function Note({ beamed }: { beamed: boolean }) {
  return (
    <svg viewBox="0 0 12 12" fill="currentColor" className="size-3">
      {beamed ? (
        <>
          <ellipse cx="3" cy="10" rx="2.4" ry="1.8" transform="rotate(-20 3 10)" />
          <ellipse cx="9.2" cy="9" rx="2.4" ry="1.8" transform="rotate(-20 9.2 9)" />
          <rect x="4.5" y="2.4" width="1.2" height="7.6" rx="0.6" />
          <rect x="10.6" y="1.4" width="1.2" height="7.6" rx="0.6" />
          <path d="M4.5 2.4 11.8 1.2v2.1L4.5 4.5z" />
        </>
      ) : (
        <>
          <ellipse cx="4.2" cy="9.6" rx="2.8" ry="2.1" transform="rotate(-20 4.2 9.6)" />
          <rect x="6.2" y="1.2" width="1.3" height="8.6" rx="0.6" />
          <path d="M7.4 1.2c.4 1.8 2.9 2.4 3 4.8-.8-1.3-1.8-1.8-3-1.9z" />
        </>
      )}
    </svg>
  );
}

/**
 * ハートと、押したときの動き。入れたときは弾んで音符が舞い、外したときは小さく縮んで戻る。
 * 押すたびに key を変えて、動きを頭から流し直す（最初に開いたときは動かさない）
 */
function Heart({ on, beat, size }: { on: boolean; beat: number; size: string }) {
  return (
    <span key={beat} className="relative grid place-items-center">
      <Icon
        name={on ? 'heartFill' : 'heart'}
        className={`${size} ${beat === 0 ? '' : on ? 'animate-heart-pop' : 'animate-heart-unpop'}`}
      />
      {beat > 0 && on && (
        // data-heart-notes は、音符が行の外まで舞えるようにする目印（globals.css の song-row）
        <span
          aria-hidden
          data-heart-notes
          className="pointer-events-none absolute inset-0 grid place-items-center"
        >
          {NOTES.map(({ angle, tilt, beamed }, i) => (
            <span
              key={angle}
              className={`absolute animate-heart-note opacity-0 ${i % 2 === 0 ? 'text-accent' : 'text-miku'}`}
              style={{ '--angle': `${angle}deg`, '--tilt': `${tilt}deg` } as CSSProperties}
            >
              <Note beamed={beamed} />
            </span>
          ))}
        </span>
      )}
    </span>
  );
}

/**
 * お気に入りのハート。入っていれば塗りのハートを差し色で、入っていなければ線だけのハートを出す。
 * 曲の行の中に置くときは、行を押したときの動き（その曲を流す）に届かないよう、押しても外へ伝えない。
 *
 * quiet は一覧の行に置くとき。入れていない曲のハートは、マウスを載せた行（group）とキーボードで選んだときだけ出し、
 * マウスの無い端末（スマホ）では出さない。お気に入りは聴きながら再生の帯で入れるのが主で、
 * 一覧のハートは、いま流している曲を止めずに入れておくためのもの（Spotify と同じ形。2026-10-09）
 */
export function FavoriteButton({
  song,
  quiet = false,
  keyshortcuts,
  className = '',
}: {
  song: QueueItem;
  quiet?: boolean;
  /** キーで押せるボタンにする（再生の帯のハートだけ。player-keys.tsx） */
  keyshortcuts?: string;
  className?: string;
}) {
  const { has, toggle } = useFavorites();
  const on = has(song.songId);
  const t = useText(TEXT);
  const title = useSongTitle()(song).main;
  const [beat, setBeat] = useState(0);
  const shown =
    quiet && !on
      ? 'hidden opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:hover)]:grid'
      : 'grid';
  return (
    <button
      type="button"
      aria-label={on ? t.remove(title) : t.add(title)}
      aria-pressed={on}
      aria-keyshortcuts={keyshortcuts}
      onClick={(e) => {
        e.stopPropagation();
        toggle(song);
        setBeat((b) => b + 1);
      }}
      className={`${shown} ${ICON_SM} ${on ? 'text-accent' : 'text-muted hover:text-foreground'} ${className}`}
    >
      <Heart on={on} beat={beat} size="size-5" />
    </button>
  );
}

/** ボカロPのお気に入りのハート。ボカロPの画面の名前の横に置く。形と色は曲のハートと同じ */
export function FavoriteProducerButton({ producer }: { producer: FavoriteProducer }) {
  const { has, toggle } = useFavoriteProducers();
  const on = has(producer.id);
  const t = useText(TEXT);
  const name = useProducerName()(producer.id, producer.name);
  const [beat, setBeat] = useState(0);
  return (
    <button
      type="button"
      aria-label={on ? t.remove(name) : t.add(name)}
      aria-pressed={on}
      onClick={() => {
        toggle(producer);
        setBeat((b) => b + 1);
      }}
      className={`grid ${ICON} ${on ? 'text-accent' : 'text-muted hover:text-foreground'}`}
    >
      <Heart on={on} beat={beat} size="size-6" />
    </button>
  );
}
