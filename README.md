# UTM Link Builder — منشئ روابط UTM

A Chrome extension (Manifest V3) that turns a page URL into a clean, tagged campaign link in about three seconds. Pick the source and medium from a short list (or type your own), type the campaign, and copy the result. English and Arabic, full RTL.

![English UI](docs/screenshot-en.png)
![Arabic UI](docs/screenshot-ar.png)

## What it does

- Prefills the page URL from the tab you are on (this is the only thing `activeTab` is used for).
- Source and medium dropdowns cover the channels a marketer actually uses (Facebook, Instagram, Google, TikTok, LinkedIn, WhatsApp, newsletter, referral, QR…) with a **Custom…** option for anything else.
- Campaign is free text, with suggestions from links you built before.
- Removes any existing `utm_*` parameters before adding the new ones, so a re-tagged link never ends up with two sources. Everything else in the query string is kept.
- One click copies the link. The last six links stay in the popup for reuse — click one to copy it again.
- Arabic and English UI with a one-click switch; the layout flips to RTL but the URL itself stays LTR.

## Install

1. Open `chrome://extensions`
2. Turn on **Developer mode**
3. **Load unpacked** → choose this folder

There is no build step: the folder is the extension.

## Permissions

`activeTab` only. No host permissions, no background worker, no network calls, no analytics, no account. The recent-links list lives in the extension's own `localStorage`.

## How it was tested

Automated checks in Chromium cover: the URL builder (old `utm_*` stripped, other parameters kept), rejection of empty / non-http / `javascript:` input, the custom-source slug (`Partners List` → `partners_list`), history surviving a reload, copy feedback, the Arabic RTL switch, and zero console errors. The manifest was validated with Chrome's own extension packer.

That is **12 automated checks** in this repo's test run, all passing.

## Publishing checklist

- Chrome Web Store developer account — **$5 one-time fee**, needs a Google account.
- Store assets: 1280×800 screenshots (both languages), 440×280 promo tile, description in EN + AR.
- Privacy tab: "no user data collected" — accurate here, nothing leaves the browser.
- Review usually takes a few days.

## بالعربي

إضافة كروم لبناء روابط UTM: تختار المصدر والوسيط من قائمة قصيرة أو تكتبهما بنفسك، تكتب اسم الحملة، وتحصل على رابط نظيف بزر نسخ، مع الاحتفاظ بآخر ستة روابط. تحذف أي `utm_*` قديم قبل الإضافة، وتعمل بالعربية والإنجليزية مع اتجاه RTL كامل. لا تطلب أي صلاحية غير التبويب الحالي، ولا ترسل أي بيانات إلى أي مكان.
