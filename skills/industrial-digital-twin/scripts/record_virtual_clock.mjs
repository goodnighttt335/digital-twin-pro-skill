#!/usr/bin/env node
/**
 * Industrial Digital Twin Pro — 虚拟时钟 60fps 确定性录屏脚本 (record_virtual_clock.mjs)
 * 彻底解决「后台标签页 requestAnimationFrame 暂停」与「录屏卡顿掉帧」痛点！
 *
 * 依赖：npm i -D playwright，本地已安装 ffmpeg
 * 用法：
 *   node record_virtual_clock.mjs --url http://127.0.0.1:4198 --out ./demo.mp4 --sec 10 --fps 60
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

function parseArgs(argv) {
  const args = { url: 'http://127.0.0.1:5173', out: './twin_capture.mp4', sec: 8, fps: 60, width: 1920, height: 1080 };
  for (let i = 2; i < argv.length; i += 2) {
    const k = argv[i]?.replace(/^--/, '');
    const v = argv[i + 1];
    if (k && v !== undefined) args[k] = Number.isNaN(Number(v)) ? v : Number(v);
  }
  return args;
}

async function main() {
  const cfg = parseArgs(process.argv);
  const { chromium } = await import('playwright');

  const frameDir = fs.mkdtempSync(path.resolve('./.twin_frames_tmp-'));
  console.log('Frames retained on failure:', frameDir);

  const browser = await chromium.launch({
    headless: true, channel: process.env.BROWSER_CHANNEL || undefined,
    args: ['--use-gl=angle', '--enable-webgl', '--ignore-gpu-blocklist'],
  });
  const page = await browser.newPage({ viewport: { width: cfg.width, height: cfg.height } });

  // 注入虚拟时钟，完全接管 performance.now / Date.now / requestAnimationFrame
  try {
    await page.addInitScript(() => {
      let virtualNow = 1000;
      const queue = [];
      window.performance.now = () => virtualNow;
      Date.now = () => virtualNow;
      window.requestAnimationFrame = (cb) => {
        queue.push(cb);
        return queue.length;
      };
      window.__stepVirtualFrame = (dtMs) => {
        virtualNow += dtMs;
        const batch = queue.splice(0, queue.length);
        for (const cb of batch) cb(virtualNow);
      };
    });

    await page.goto(cfg.url, { waitUntil: 'networkidle' });

    const totalFrames = Math.round(cfg.sec * cfg.fps);
    const dtMs = 1000 / cfg.fps;
    console.log(`开始确定性逐帧录制：${cfg.width}x${cfg.height} @ ${cfg.fps}fps，共 ${totalFrames} 帧...`);

    for (let f = 0; f < totalFrames; f++) {
      await page.evaluate((stepMs) => window.__stepVirtualFrame(stepMs), dtMs);
      const framePath = path.join(frameDir, `frame_${String(f).padStart(5, '0')}.jpg`);
      await page.screenshot({ path: framePath, type: 'jpeg', quality: 94 });
      if ((f + 1) % cfg.fps === 0) console.log(`  已录制 ${f + 1}/${totalFrames} 帧`);
    }

  } finally {
    await browser.close();
  }

  console.log('正在调用 FFmpeg 合成高码率 MP4...');
  execFileSync(
    'ffmpeg',
    [
      '-n',
      '-framerate', String(cfg.fps),
      '-i', path.join(frameDir, 'frame_%05d.jpg'),
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-crf', '16',
      cfg.out,
    ],
    { stdio: 'inherit' }
  );

  fs.rmSync(frameDir, { recursive: true, force: true });
  console.log(`✅ 录制完成: ${path.resolve(cfg.out)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
