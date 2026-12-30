import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

/**
 * 曲の行の速さと、開いたときの本文の位置（2026-12-30 に直した3点）。どれも見た目では気づきにくいので、仕組みの側を確かめる。
 *
 * - 曲を押したときに描き直すのは、流れている行と流れなくなった行だけ
 * - 画面の外の行は中身を描かない（見えていない字の書体を読み込まない）。描く前と後で高さが同じ
 * - 動画の画面では、JavaScript が動く前から上の帯が無い（遅れて消えると本文が跳ねる）
 */

type Fiber = {
  tag: number;
  type: unknown;
  memoizedProps: { className?: unknown } | null;
  stateNode: unknown;
  alternate: Fiber | null;
  child: Fiber | null;
  sibling: Fiber | null;
};
type Counter = Window & { __rowsPerCommit: number[] };

/** React が画面に反映するたびに、描き直した曲の行（本文の一覧の中だけ。次に流れる曲の板は数えない）を数えて window.__rowsPerCommit に残す */
async function countRows(page: Page) {
  await page.addInitScript(() => {
    const HOST = 5;
    const counts: number[] = [];
    (window as unknown as Counter).__rowsPerCommit = counts;
    const redrawn = (fiber: Fiber): number => {
      const before = fiber.alternate;
      if (!before) return 0;
      const isRow =
        fiber.tag === HOST &&
        String(fiber.memoizedProps?.className).includes('song-row') &&
        (fiber.stateNode as Element).closest('main') !== null;
      let total = isRow && fiber.memoizedProps !== before.memoizedProps ? 1 : 0;
      if (fiber.child === before.child) return total;
      for (let child = fiber.child; child; child = child.sibling) total += redrawn(child);
      return total;
    };
    Object.assign(window, {
      __REACT_DEVTOOLS_GLOBAL_HOOK__: {
        supportsFiber: true,
        renderers: new Map(),
        inject: () => 1,
        onCommitFiberUnmount: () => {},
        onPostCommitFiberRoot: () => {},
        onCommitFiberRoot: (_: number, root: { current: Fiber }) =>
          counts.push(redrawn(root.current)),
      },
    });
  });
}

const rowsPerCommit = (page: Page) =>
  page.evaluate(() => (window as unknown as Counter).__rowsPerCommit.splice(0));

test('曲を押しても、描き直すのは流れる行と流れなくなる行だけ', async ({ page, request }) => {
  await countRows(page);
  const queue = (await (await request.get('/api/producer-queue/45')).json()) as unknown[];
  await page.addInitScript(
    (songs) => {
      if (window.top !== window) return;
      localStorage.setItem('vocafy-favorites', songs);
      localStorage.setItem('vocafy-favorites-refreshed', String(Date.now()));
    },
    JSON.stringify(queue.slice(0, 10)),
  );

  for (const path of ['/producers/45', '/favorites/songs']) {
    await page.goto(path);
    const rows = page.locator('main .song-row');
    await expect(rows.nth(3)).toBeAttached();
    expect(await rows.count()).toBeGreaterThan(3);
    await rows.nth(1).getByRole('button').first().click();
    await expect(page.getByRole('button', { name: '一時停止' }).first()).toBeVisible();
    await rowsPerCommit(page);
    await rows.nth(3).getByRole('button').first().click();
    await expect(rows.nth(3)).toHaveClass(/bg-glass/);
    await expect(rows.nth(1)).not.toHaveClass(/bg-glass/);
    const counts = await rowsPerCommit(page);
    expect(Math.max(...counts), path).toBeGreaterThan(0);
    expect(Math.max(...counts), path).toBeLessThanOrEqual(2);
  }
});

test('画面の外の行は中身を描かず、描く前と後で高さが同じ', async ({ page }) => {
  for (const path of ['/producers/45', '/years/2024']) {
    await page.goto(path);
    const row = page.locator('main .song-row').last();
    await expect(row).toBeAttached();
    // ブラウザは画面の少し先まで描いておくので、十分に離す
    await page.locator('main').evaluate((el) => (el.style.paddingTop = '9000px'));
    const drawn = () =>
      row.evaluate((el) =>
        el.firstElementChild?.checkVisibility({ contentVisibilityAuto: true } as object),
      );
    await expect.poll(drawn, path).toBe(false);
    await row.scrollIntoViewIfNeeded();
    await expect.poll(drawn, path).toBe(true);
    // 描いたあとの高さと、描く前に使う高さ（覚えている高さは使わせない）
    const [after, before] = await row.evaluate((el: HTMLElement) => {
      const shown = el.getBoundingClientRect().height;
      const size = getComputedStyle(el).getPropertyValue('contain-intrinsic-block-size');
      el.style.setProperty('contain-intrinsic-block-size', size.replace('auto ', ''));
      el.style.contentVisibility = 'hidden';
      return [shown, el.getBoundingClientRect().height];
    });
    expect(Math.abs(after - before), path).toBeLessThan(0.1);
  }
});

test('ハートの音符が舞うあいだは、行の外にはみ出しても切れない', async ({ page, isMobile }) => {
  test.skip(isMobile, '一覧のハートはマウスのある端末だけに出る');
  await page.goto('/producers/45');
  const row = page.locator('main .song-row').nth(1);
  await expect(row).toHaveCSS('content-visibility', 'auto');
  await row.hover();
  await row.getByRole('button', { name: /お気に入りに入れる/ }).click();
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await expect(row).toHaveCSS('content-visibility', 'visible');
});

test('スマホの動画の画面では、JavaScript が動く前から上の帯が無い', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'スマホの組み立て');
  await page.route('**/_next/static/**/*.js*', (route) => route.abort());
  const header = page.locator('.chrome-header');
  const top = () => page.locator('main').evaluate((el) => el.getBoundingClientRect().top + scrollY);
  for (const path of ['/producers/45', '/years/2024/play', '/favorites/songs']) {
    await page.goto(path);
    await expect(header, path).toBeHidden();
    expect(await top(), path).toBe(0);
  }
  await page.goto('/producers');
  await expect(header).toBeVisible();
  expect(await top()).toBeGreaterThan(0);
});

test('スマホで動画の画面を出入りすると、上の帯が戻り、また消える', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'スマホの組み立て');
  const header = page.locator('.chrome-header');
  await page.goto('/producers');
  await expect(header).toBeVisible();
  await page.locator('main a[href^="/producers/"]').first().click();
  await expect(page).toHaveURL(/\/producers\/\d+$/);
  await expect(header).toBeHidden();
  await page.goBack();
  await expect(page).toHaveURL(/\/producers$/);
  await expect(header).toBeVisible();
  await page.goForward();
  await expect(header).toBeHidden();
});
