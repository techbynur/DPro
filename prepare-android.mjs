// CI-তে `npx cap add android` এর পর চলে: আইকন, পারমিশন ও সংস্করণ নম্বর বসায়।
import fs from 'fs';
import path from 'path';

const main = 'android/app/src/main';
const res = path.join(main, 'res');

// 1) অ্যাপ আইকন (resources/android/mipmap-*/ ফোল্ডারের ছবিগুলো বসানো হয়)
const src = 'resources/android';
for (const d of fs.readdirSync(src)) {
  const to = path.join(res, d);
  fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(path.join(src, d))) fs.copyFileSync(path.join(src, d, f), path.join(to, f));
}

// 2) আইকনের পেছনের রং
fs.mkdirSync(path.join(res, 'values'), { recursive: true });
fs.writeFileSync(path.join(res, 'values/ic_launcher_background.xml'),
  '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#2A1F6B</color>\n</resources>\n');

// 3) ভাইব্রেশনের অনুমতি
const mf = path.join(main, 'AndroidManifest.xml');
let m = fs.readFileSync(mf, 'utf8');
if (!m.includes('android.permission.VIBRATE')) {
  m = m.replace('</manifest>', '    <uses-permission android:name="android.permission.VIBRATE" />\n</manifest>');
  fs.writeFileSync(mf, m);
}

// 4) সংস্করণ নম্বর (প্রতিবার বিল্ডে বাড়ে, তাই নতুন APK পুরোনোর উপর ইনস্টল হয়)
const gf = 'android/app/build.gradle';
let g = fs.readFileSync(gf, 'utf8');
const n = process.env.RUN_NUMBER || '1';
g = g.replace(/versionCode\s+\d+/, `versionCode ${n}`).replace(/versionName\s+"[^"]*"/, `versionName "1.${n}"`);
fs.writeFileSync(gf, g);

console.log('DPro Android প্রজেক্ট প্রস্তুত (build ' + n + ')');
