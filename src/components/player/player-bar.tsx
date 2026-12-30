'use client';

import { SongTitleText, useProducerName, useSongTitle } from '@/components/display-names';
import { Link } from '@/i18n/navigation';
import { useRouter } from '@/i18n/navigation';
import { type PointerEvent, useEffect, useRef } from 'react';
import type { QueueItem } from '@/lib/catalog';
import { leave } from '@/lib/leave';
import { NO_RESTORE } from '@/lib/no-restore';
import { smallThumbOf } from '@/lib/thumb';
import { FadeImage } from '../fade-image';
import { FavoriteButton } from '../favorite-button';
import { Icon } from '../icon';
import { PlaybackMode } from './playback-mode';
import { type PlaybackTime, type Sleep, usePlaybackTime, usePlayer } from './player-provider';
import { Marquee } from '../marquee';
import { ICON } from '../button-styles';
import { clock, now } from './playback-time';
import { IMAGE_SIZES } from '@/lib/image-sizes';
import { SEEK_STEP } from '@/lib/input';
import { GLASS } from '@/components/surface-styles';
import { defineText } from '@/i18n/text';
import { useText } from '@/i18n/navigation';
import { TERMS } from '@/i18n/terms';
import { useVoiceNames } from '@/components/voice-names';

const TEXT = defineText({
  ja: {
    prev: '前の曲',
    next: '次の曲',
    loading: '読み込んでいます…',
    mute: '消音',
    unmute: '消音を解除',
    volume: '音量',
    close: 'プレイヤーを閉じる',
    shrink: '動画を縮めて前の画面に戻る',
    position: '再生位置',
  },
  en: {
    prev: 'Previous',
    next: 'Next',
    loading: 'Loading…',
    mute: 'Mute',
    unmute: 'Unmute',
    volume: 'Volume',
    close: 'Close player',
    shrink: 'Minimize video and go back',
    position: 'Seek',
  },
});

/** 音量のアイコンを、小さい音の形にする境目（0〜100） */
const VOLUME_LOW = 50;

/**
 * 画面の下に出したままにする操作の帯。曲を選ぶと下からせり上がり、閉じると下へ消える。
 * スマホでは下のタブの上に載せ、タブと合わせて一枚の浮いた板に見せる。タブが隠れたときは、帯だけで角の丸い板になる（globals.css）。
 * パソコンでは、左のメニューや上の段と同じく、画面の端から 12px 離した角丸の板として浮かせる。
 * 消えきるまでは最後の曲を出しておくので、item は今の曲ではなく「最後に出した曲」。
 * 最初の1曲でもせり上がって見えるよう、曲を選ぶ前から閉じた状態で置いておく
 */
export function PlayerBar({ item, open }: { item: QueueItem | null; open: boolean }) {
  const {
    playing,
    loading,
    hasPrev,
    hasNext,
    toggle,
    step,
    close,
    seek,
    sleep,
    volume,
    muted,
    setVolume,
    toggleMute,
  } = usePlayer();
  const time = usePlaybackTime();
  const router = useRouter();
  const t = useText(TEXT);
  const terms = useText(TERMS);
  const voices = useVoiceNames();
  const producerName = useProducerName();
  const songTitle = useSongTitle();

  return (
    <div
      aria-hidden={!open}
      inert={!open}
      className={`${GLASS} chrome-bottom chrome-bar fixed inset-x-gutter bottom-(--bar-bottom) z-chrome h-bar rounded-t-2xl border-b-0 transition duration-move md:rounded-2xl md:border-b md:shadow-float ${
        open ? '' : 'pointer-events-none translate-y-full opacity-0'
      }`}
    >
      <SleepFill sleep={sleep} />
      <Progress time={time} playing={playing} onSeek={seek} />

      <div className="relative flex h-full items-center gap-3 px-3 sm:gap-4 sm:px-4">
        <div className="flex items-center sm:gap-1">
          <BarButton label={t.prev} disabled={!hasPrev} onClick={() => step(-1)}>
            <Icon name="prev" />
          </BarButton>
          <BarButton
            label={playing ? terms.pause : terms.play}
            large
            onClick={toggle}
            disabled={loading}
          >
            {loading ? (
              <span className="size-5 animate-spin rounded-full border-2 border-on-miku/30 border-t-on-miku" />
            ) : (
              <Icon name={playing ? 'pause' : 'play'} />
            )}
          </BarButton>
          <BarButton label={t.next} disabled={!hasNext} onClick={() => step(1)}>
            <Icon name="next" />
          </BarButton>
        </div>
        <Clock time={time} playing={playing} />

        {item ? (
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <FadeImage
              key={item.videoId}
              src={smallThumbOf(item)}
              alt=""
              width={IMAGE_SIZES.barThumb.width}
              height={IMAGE_SIZES.barThumb.height}
              className="hidden aspect-video rounded object-cover sm:block"
            />
            <div className="min-w-0">
              <Marquee className="text-sm font-bold" text={songTitle(item).main}>
                <SongTitleText song={item} />
              </Marquee>
              {/* ボカロP名と歌声。スマホは帯が狭く、前はボカロP名だけにしていたが、収まらなければ流すので歌声も出す（2026-10-12） */}
              <Marquee
                className="text-xs text-muted"
                text={
                  loading
                    ? ''
                    : `${producerName(item.producerId, item.producerName)}・${voices.text(item.vocalists)}`
                }
              >
                {loading ? (
                  t.loading
                ) : (
                  <>
                    <Link href={`/producers/${item.producerId}`} className="hover:text-foreground">
                      {producerName(item.producerId, item.producerName)}
                    </Link>
                    {item.vocalists && ` ・ ${voices.text(item.vocalists)}`}
                  </>
                )}
              </Marquee>
            </div>
            {!loading && <FavoriteButton song={item} keyshortcuts="H" />}
          </div>
        ) : (
          <div className="flex-1" />
        )}

        {/*
          音量。iPhone と iPad は埋め込みの音量を Web から変えられず、本体のボタンで調節する決まりなので、
          スマホの幅では出さない
        */}
        {/* ラジオはランダム・ループと同じ「この先どう流すか」のボタンなので並べる（スマホは画面の中に同じ並びで置く） */}
        <PlaybackMode className="hidden md:flex" radio />
        <div className="hidden items-center gap-1 md:flex">
          <BarButton label={muted ? t.unmute : t.mute} onClick={toggleMute}>
            <Icon
              name={
                muted || volume === 0 ? 'volumeOff' : volume < VOLUME_LOW ? 'volumeLow' : 'volume'
              }
            />
          </BarButton>
          <input
            type="range"
            min={0}
            max={100}
            value={muted ? 0 : volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label={t.volume}
            className="w-24 cursor-pointer accent-accent"
          />
        </div>

        {/*
          スマホの動画の画面（ボカロPの画面など。globals.css と同じく data-stage-video で見分ける）のあいだは、× の代わりに縮めるボタンを出す。
          押すと前の画面に戻り、動画は右下の窓に縮む（YouTube のアプリの動画の画面の左上の矢印と同じ役目）。
          帯に足すと曲名が削られるので、入れ替える。閉じたいときは、縮めたあとの窓か帯の × で閉じる
        */}
        <BarButton
          label={t.close}
          onClick={close}
          className="max-md:[html:has([data-stage-video])_&]:hidden"
        >
          <Icon name="close" />
        </BarButton>
        <BarButton
          label={t.shrink}
          onClick={() => leave(router)}
          className="md:hidden [html:not(:has([data-stage-video]))_&]:hidden"
        >
          <Icon name="down" />
        </BarButton>
      </div>
    </div>
  );
}

/**
 * スリープタイマーの残り。帯の地を薄い差し色で塗り、入れてからの時間につれて左の端から右へ削っていく。
 * 「この曲が終わったら」では出さない（上の再生位置の線と同じ動きを繰り返すだけになる）。
 * 描き直しは再生位置の線と同じく、React を通さず毎フレーム要素の大きさを変える
 */
function SleepFill({ sleep }: { sleep: Sleep | null }) {
  const fill = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (sleep?.kind !== 'at') return;
    let id = 0;
    const draw = () => {
      const left = (sleep.at - Date.now()) / (sleep.at - sleep.from);
      if (fill.current) fill.current.style.scale = `${Math.min(1, Math.max(0, left))} 1`;
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(id);
  }, [sleep]);
  if (sleep?.kind !== 'at') return null;
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-t-2xl md:rounded-2xl"
    >
      <span ref={fill} className="absolute inset-0 origin-right bg-accent/10" />
    </span>
  );
}

/**
 * 再生位置の線。時刻は 0.5 秒おきにしか拾えないので、間は毎フレーム補って描く。
 * 描き直しは React を通さず、要素の幅とつまみの位置を直接変える。
 * 押した位置へ飛び、つまみをドラッグすると離したところへ飛ぶ。キーボードの左右で 5 秒ずつ動かせる
 */
function Progress({
  time,
  playing,
  onSeek,
}: {
  time: PlaybackTime;
  playing: boolean;
  onSeek: (seconds: number) => void;
}) {
  const t = useText(TEXT);
  const fill = useRef<HTMLSpanElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  // 指（マウス）を動かしているあいだだけ出す、飛び先の時間。スマホは時間の表示が無いので、これが頼り
  const bubble = useRef<HTMLSpanElement>(null);
  // ドラッグ中は、再生の進みではなく指の位置を描く
  const dragging = useRef<number | null>(null);

  const paint = (ratio: number) => {
    const r = Math.min(1, Math.max(0, ratio));
    // Tailwind の scale-x-0 は transform ではなく scale を使うので、こちらも scale で上書きする
    if (fill.current) fill.current.style.scale = `${r} 1`;
    if (knob.current) knob.current.style.left = `${r * 100}%`;
  };

  /** 飛び先の時間を出す。null で隠す。画面の端で切れないよう、位置は端から少し内側に収める */
  const showBubble = (ratio: number | null) => {
    const el = bubble.current;
    if (!el) return;
    if (ratio === null) {
      el.dataset.shown = 'false';
      return;
    }
    el.textContent = clock(ratio * time.duration);
    el.style.left = `clamp(1.75rem, ${ratio * 100}%, calc(100% - 1.75rem))`;
    el.dataset.shown = 'true';
  };

  useEffect(() => {
    let id = 0;
    const draw = () => {
      if (dragging.current === null) {
        paint(time.duration > 0 ? now(time, playing) / time.duration : 0);
      }
      if (playing) id = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(id);
  }, [time, playing]);

  const ratioAt = (el: HTMLElement, clientX: number) => {
    const r = el.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width));
  };
  /** 指の位置を飛び先にして、線と飛び先の時間を描く */
  const track = (e: PointerEvent<HTMLElement>) => {
    dragging.current = ratioAt(e.currentTarget, e.clientX);
    paint(dragging.current);
    showBubble(dragging.current);
  };
  const current = now(time, playing);

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={t.position}
      aria-valuemin={0}
      aria-valuemax={Math.round(time.duration)}
      aria-valuenow={Math.round(current)}
      aria-valuetext={`${clock(current)} / ${clock(time.duration)}`}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        track(e);
      }}
      onPointerMove={(e) => {
        if (dragging.current !== null) track(e);
      }}
      onPointerUp={(e) => {
        if (dragging.current === null) return;
        onSeek(ratioAt(e.currentTarget, e.clientX) * time.duration);
        dragging.current = null;
        showBubble(null);
      }}
      onPointerCancel={() => {
        dragging.current = null;
        showBubble(null);
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') onSeek(Math.min(time.duration, current + SEEK_STEP));
        if (e.key === 'ArrowLeft') onSeek(Math.max(0, current - SEEK_STEP));
      }}
      // 当たり判定は見た目の線より広くとる。線は帯の上の縁に重ねる。
      // スマホは指で狙うので、上へ広げる（下へ広げると曲名や再生ボタンに重なる）。
      // 帯の角が丸いので、線が角からはみ出さないよう左右を内に寄せる（パソコンも浮いた板なので同じ）。
      // つまみは帯の上の縁に乗るので、下半分が帯の中身（後ろに並ぶ relative の要素）に潜らないよう、中身より上に重ねる。
      // 潜っていたころは、スマホでつまみをつかんで引くと帯の中身が受け取り、位置が動かなかった（2026-10-14、Android の Chrome で）
      className="group absolute inset-x-4 -top-2 z-raised h-4 cursor-pointer touch-none outline-none max-md:-top-6 max-md:h-8"
    >
      <span
        ref={bubble}
        aria-hidden
        data-shown="false"
        className="pointer-events-none absolute bottom-5 -translate-x-1/2 rounded-md bg-foreground px-2 py-0.5 text-xs font-bold tabular-nums text-background opacity-0 shadow-mark transition-opacity duration-react data-[shown=true]:opacity-100"
      />
      {/* 見た目の線とつまみは、当たり判定の下の端に置く（スマホで当たり判定を上へ広げても、線の位置は変わらない） */}
      <span className="absolute inset-x-0 bottom-0 h-4">
        <span className="absolute inset-x-0 top-1.5 h-1 bg-line transition-layout duration-react group-hover:top-1.25 group-hover:h-1.5" />
        <span
          ref={fill}
          className="absolute inset-x-0 top-1.5 h-1 origin-left scale-x-0 bg-accent transition-layout duration-react group-hover:top-1.25 group-hover:h-1.5"
        />
        <span
          ref={knob}
          // マウスの無い端末では、どこを狙えばよいか分かるよう、つまみを常に出す
          className="absolute top-2 size-3 -translate-1/2 scale-0 rounded-full bg-accent shadow-mark transition duration-react group-hover:scale-100 group-focus-visible:scale-100 group-active:scale-100 [@media(hover:none)]:scale-100"
        />
      </span>
    </div>
  );
}

function Clock({ time, playing }: { time: PlaybackTime; playing: boolean }) {
  return (
    <span className="hidden w-24 shrink-0 text-xs tabular-nums text-muted md:block">
      {clock(now(time, playing))} / {clock(time.duration)}
    </span>
  );
}

function BarButton({
  label,
  large,
  disabled,
  onClick,
  className = '',
  children,
}: {
  label: string;
  large?: boolean;
  disabled?: boolean;
  onClick: () => void;
  /** 見せる・隠すの切り替えなど、足す指定 */
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      {...NO_RESTORE}
      onClick={onClick}
      // 小さなボタンは、ほかのアイコンだけのボタン（ICON）と同じく、指を乗せたときに丸い地を出す
      className={`grid disabled:opacity-disabled ${className} ${
        large
          ? 'size-11 shrink-0 place-items-center rounded-full bg-miku text-on-miku shadow-press transition duration-react hover:brightness-110 active:scale-95 disabled:opacity-100 [&_svg]:size-6'
          : `${ICON} text-muted hover:text-foreground disabled:hover:bg-transparent`
      }`}
    >
      {children}
    </button>
  );
}
