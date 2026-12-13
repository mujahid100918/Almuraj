# আলমুরাজ ওয়েবসাইট — Vercel-এ প্রকাশের নির্দেশিকা
# AlMuraj Website — Vercel Deployment Guide

আল মোরাজ ফুড লিমিটেডের (AlMuraj) অফিসিয়াল ওয়েবসাইটের স্ট্যাটিক সংস্করণ।
কোনো build ধাপ লাগে না — ফাইলগুলো যেমন আছে তেমনই Vercel-এ চলবে।

Static website for AlMuraj (Al Moraj Food Ltd). No build step required —
Vercel serves these files as-is.

## ফাইলসমূহ / Files

- `index.html` — পুরো ওয়েবসাইট (HTML/CSS/JS এক ফাইলে)
- ছবিগুলো `index.html`-এর ভেতরেই বসানো আছে (আলাদা assets ফোল্ডার লাগে না)
- `vercel.json` — Vercel সেটিংস (clean URL ও ছবির cache)

## Vercel-এ প্রকাশের উপায় / How to deploy

### উপায় ১: GitHub দিয়ে (সবচেয়ে ভালো) / Option 1: GitHub (recommended)

1. GitHub-এ একটি নতুন repository তৈরি করুন (যেমন `Almuraj`)।
2. এই ফোল্ডারের সব ফাইল repository-তে upload করুন।
3. [vercel.com](https://vercel.com)-এ GitHub দিয়ে সাইন-ইন করুন।
4. **Add New → Project** চাপুন, repository-টি বেছে **Import** করুন।
5. Framework Preset: **Other** রাখুন, Root Directory: `./` — তারপর **Deploy** চাপুন।
6. কিছুক্ষণের মধ্যে `almuraj.vercel.app`-এর মতো একটি লিংক পাবেন।

এরপর GitHub-এ ফাইল বদলালেই Vercel নিজে থেকে নতুন সংস্করণ প্রকাশ করবে।

### উপায় ২: Vercel CLI দিয়ে / Option 2: Vercel CLI

```bash
npm install -g vercel
cd almuraj-vercel
vercel --prod
```

প্রথমবার সাইন-ইন ও প্রজেক্টের নাম জিজ্ঞেস করবে; বাকি সব default রাখলেই চলবে।

### উপায় ৩: সরাসরি আপলোড / Option 3: Drag & drop

Vercel Dashboard-এ **Add New → Project** থেকে ফোল্ডারটি টেনে এনে (drag & drop)
আপলোড করলেও deploy হয়ে যাবে।

## নিজের ডোমেইন যোগ করা / Adding a custom domain

1. Vercel Dashboard-এ প্রজেক্ট খুলুন → **Settings → Domains**।
2. ডোমেইন লিখুন (যেমন `almuraj.com`) → **Add**।
3. Vercel যে DNS রেকর্ড দেখাবে, ডোমেইন কেনা কোম্পানির (যেমন Namecheap)
   DNS সেটিংসে সেগুলো বসান।
4. কিছুক্ষণের মধ্যে ডোমেইনটি ওয়েবসাইটের সঙ্গে যুক্ত হয়ে যাবে (HTTPS-সহ)।

## তথ্য বদলানো / Editing content

- পণ্যের নাম, বিবরণ ও ছবি: `index.html`-এর ভেতরে `PRODUCTS` তালিকায়।
- ছবি বদলাতে: `assets/` ফোল্ডারে একই নামে নতুন ছবি রাখুন।
- ফোন/WhatsApp নম্বর যোগ করতে চাইলে Muse-কে বললেই যোগ করে দেওয়া যাবে।
