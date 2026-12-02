# Shahadat-style Messenger inbox bot

Inbox-focused adaptation inspired by [SHAHADAT CHAT BOT](https://gitlab.com/shahadat-sahu/SHAHADAT-CHAT-BOT). The original MIT copyright and license are in `LICENSE`. The Telegram bot in the repository root is separate.

## Setup

1. Install Node.js 22 and run `cd messenger-bot && npm install`.
2. Export **your own** Facebook session as an FCA-compatible JSON cookie array using a trusted browser extension, and save it as `messenger-bot/appstate.json`. Each object must have `key` and `value`; the array must include nonempty `c_user` and `xs` cookies. Depending on the exporter, a `name` field may need to be renamed to `key`. Alternatively set `APPSTATE_PATH` to the JSON file or `APPSTATE` to its JSON contents. An extension is not included and compatibility with a particular Lemur Browser extension has not been verified.
3. Run `npm start`. Send a message from another account to the bot account. `help` shows the menu. Other messages receive a default Bangla acknowledgement.

Appstate grants account access: never share it, commit it, or upload it to an untrusted service. It is ignored by Git. Use an account you control and have permission to automate. The unofficial `sahu-fca` library can break or trigger Facebook account restrictions; login and delivery depend on Facebook and the session. End-to-end login has not been tested without a user session.

## Optional external reply API

Set `REPLY_API_URL` to your HTTPS endpoint and, if needed, `REPLY_API_KEY` to its bearer token. For ordinary text messages the bot sends `POST` JSON:

```json
{"message":"hello","senderId":"123","threadId":"123"}
```

The endpoint must respond with JSON such as `{"reply":"Hello!"}`. Messages and IDs are sent to that endpoint, so only configure one you trust and obtain consent from the people messaging the bot. The appstate is never sent by this integration. The endpoint must not redirect; failed requests do not send a reply. `/help` is handled locally. Without an endpoint, `AUTO_REPLY` customizes the acknowledgement; `BOT_NAME` customizes the menu.

Only private messages explicitly marked as non-group by FCA are handled. Self-messages, duplicates, empty messages and group messages are ignored. Replies within a thread are processed in arrival order. Run `npm test` for offline tests.

## Legacy source

`Script/`, `includes/`, `Main.js` and `Sahu.js` include recovered portions of the original group bot for reference, not a complete or verified copy. Some original files could not be retrieved. The inbox entry point does **not** load the legacy commands, events, or obfuscated `Main.js`; they are not tested or supported for inbox use. Known embedded third-party keys were removed. Do not run the legacy launcher or commands without independently reviewing and configuring them; original features and group behavior are not promised by this adaptation.
