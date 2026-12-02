# Messenger বাংলা ইনবক্স বট

[SHAHADAT CHAT BOT](https://gitlab.com/shahadat-sahu/SHAHADAT-CHAT-BOT) থেকে অনুপ্রাণিত ইনবক্স বট। নিজের Messenger অ্যাকাউন্টে আসা ব্যক্তিগত টেক্সট মেসেজ Gemini-তে পাঠিয়ে বাংলায় উত্তর দেওয়ার নির্দেশ দেওয়া হয়। মূল কোডের লাইসেন্স `LICENSE`-এ আছে। রিপোজিটরির মূল Telegram বটটি আলাদা।

## যা লাগবে

- Node.js 22 এবং ইন্টারনেট।
- নিজের Facebook অ্যাকাউন্টের FCA-compatible appstate JSON। Lemur Browser-এ বিশ্বস্ত extension থেকে export করতে হবে; কোনো নির্দিষ্ট extension-এর সঙ্গে সামঞ্জস্য পরীক্ষা করা হয়নি।
- Google AI Studio থেকে নিজের Gemini API key; নির্বাচিত মডেলে অ্যাক্সেস ও প্রয়োজনে billing/quota থাকতে হবে।

## চালানোর নিয়ম

1. টার্মিনালে `cd messenger-bot` এবং `npm install` চালান।
2. এই ফোল্ডারে নিজের `appstate.json` রাখুন। এটি cookie object-এর JSON array হতে হবে; প্রতিটি object-এ `key` ও `value` এবং array-তে nonempty `c_user` ও `xs` থাকতে হবে। Export-এ `name` থাকলে FCA ফরম্যাটে `key` করতে হতে পারে। চাইলে `APPSTATE_PATH` দিয়ে ফাইলের পথ অথবা `APPSTATE` দিয়ে সম্পূর্ণ JSON সেট করতে পারেন।
3. একই টার্মিনালে নিজের key environment variable হিসেবে সেট করে চালান:

```sh
export GEMINI_API_KEY='আপনার-নিজের-Gemini-API-key'
npm start
```

Windows PowerShell-এ `export`-এর বদলে `$env:GEMINI_API_KEY = 'আপনার-নিজের-Gemini-API-key'` ব্যবহার করুন। অন্য অ্যাকাউন্ট থেকে বট অ্যাকাউন্টে ইনবক্স মেসেজ পাঠান। ডিফল্ট মডেল `gemini-3.5-flash-lite`; মডেলটি আপনার Gemini API key ও অঞ্চলে উপলব্ধ থাকতে হবে; পাওয়া না গেলে API error আসবে। প্রয়োজনে `GEMINI_MODEL` environment variable দিয়ে অ্যাকাউন্টে উপলব্ধ অন্য Gemini model ID দিন।

## আচরণ ও নিরাপত্তা

- প্রতিটি ইনবক্স টেক্সট মেসেজ Gemini-তে আলাদাভাবে পাঠানো হয়; আগের কথোপকথনের history রাখা হয় না। ছবি বা ভয়েস মেসেজ বোঝার সুবিধা নেই। গ্রুপ, নিজের মেসেজ এবং ডুপ্লিকেট উপেক্ষা করা হয়।
- বট সব প্রশ্নের উত্তর বাংলায় দিতে Gemini-কে নির্দেশ দেয়, কিন্তু মডেলের ভাষা, নির্ভুলতা, safety policy, quota বা availability-এর নিশ্চয়তা দেওয়া যায় না। API ব্যর্থ হলে বাংলায় আবার চেষ্টা করতে বলা হয়।
- মেসেজের টেক্সট Google Gemini-তে পাঠানো হয়; Messenger ID বা appstate এই integration পাঠায় না। যারা বট ব্যবহার করবেন, তাদের এ বিষয়ে জানিয়ে সম্মতি নিন।
- Appstate অ্যাকাউন্টে প্রবেশের সুযোগ দেয়। API key এবং appstate কাউকে শেয়ার করবেন না বা Git-এ যোগ করবেন না। `appstate.json` Git ignore করা আছে। নিজের নিয়ন্ত্রণাধীন অ্যাকাউন্ট ব্যবহার করুন। `sahu-fca` অনানুষ্ঠানিক; Facebook পরিবর্তন বা account restriction-এর কারণে এটি বন্ধ হতে পারে।
- ব্যবহারকারীর session ও key ছাড়া বাস্তব Facebook login বা Gemini API পরীক্ষা করা হয়নি। `npm test` দিয়ে offline tests চালান।

## মূল গ্রুপ বটের ফাইল

`Script/`, `includes/`, `Main.js` ও `Sahu.js`-এ উদ্ধার করা মূল গ্রুপ বটের কিছু ফাইল রেফারেন্স হিসেবে রয়েছে। কিছু মূল ফাইল উদ্ধার করা যায়নি; এটি সম্পূর্ণ মূল repo নয়। ইনবক্স entry point পুরোনো কমান্ড বা অবফাসকেটেড launcher চালায় না; ওই ফিচারগুলো ইনবক্সে কাজ করবে বলে ধরে নেওয়া যাবে না। সেগুলো চালানোর আগে স্বাধীনভাবে যাচাই করুন।

## GitHub Actions পরীক্ষা

GitHub repository-র **Settings → Secrets and variables → Actions**-এ `MESSENGER_APPSTATE` নামে সম্পূর্ণ appstate JSON এবং `GEMINI_API_KEY` নামে key যোগ করুন। এগুলো repository ফাইল বা workflow log-এ লিখবেন না। এরপর **Actions → Messenger bot check → Run workflow** থেকে ব্রাঞ্চ নির্বাচন করে চালান। Workflow অফলাইন টেস্টের পর Gemini API ও Messenger login যাচাই করে; এটি ইনবক্সে বাস্তব মেসেজ পাঠিয়ে পরীক্ষা করে না এবং বট স্থায়ীভাবে চালু রাখে না। Workflow নতুন হলে default branch-এ না থাকা পর্যন্ত GitHub UI-তে ম্যানুয়াল dispatch নাও দেখা যেতে পারে; এই ব্রাঞ্চে workflow বা bot-এ push হলেও এটি চালু হয়। GitHub Actions access ও billing/permissions প্রয়োজন।
