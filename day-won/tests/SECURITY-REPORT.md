# Day Won security test report

2026-12-25 21:31 UTC · 149 checks · 149 passed · 0 failed

## Admin login
- ✅ GET is refused
- ✅ wrong password is refused
- ✅ missing password is refused
- ✅ 10 wrong guesses lock that connection out (even the right password waits)
- ✅ right password works from another connection
- ✅ admin answers are never cached
- ✅ raw IP address is never stored
- ✅ bad colors are thrown away
- ✅ logo text capped at 3 characters
- ✅ note capped at 300 characters
- ✅ numbers kept in range
- ✅ wording: odd keys dropped
- ✅ wording: each line capped at 2000 characters
- ✅ wording: at most 1500 lines
- ✅ logo upload: non-image data and oversized files refused
- ✅ no ADMIN_PASSWORD set: admin is switched off

## Partner sharing
- ✅ bad id refused
- ✅ put without owner token refused
- ✅ non-encrypted (non base64) data refused
- ✅ oversized data refused
- ✅ owner can save
- ✅ owner token is stored only as a hash
- ✅ someone else cannot overwrite
- ✅ someone else cannot delete
- ✅ cheer messages limited to 30 a day per connection
- ✅ messages capped in size
- ✅ answers are never cached

## User tricks
- ✅ links refused
- ✅ web addresses refused
- ✅ emails refused
- ✅ phone numbers refused
- ✅ usernames refused
- ✅ too short refused
- ✅ too long refused
- ✅ 5 tricks a day per connection
- ✅ new tricks wait for approval (not public)
- ✅ public list hides moderation fields
- ✅ "helped" counts once per connection

## Text reminders
- ✅ bad number refused
- ✅ 3 codes a day per number
- ✅ 5 wrong codes and the code is thrown away
- ✅ right code turns texts on
- ✅ site-wide cap of 300 codes a day (stops SMS pumping)

## Email reminders
- ✅ bad email refused
- ✅ confirm link always points at the real site (host header ignored)
- ✅ 3 emails a day per address
- ✅ 10 sign-ups a day per connection
- ✅ bad confirm link refused
- ✅ unsubscribe deletes the address completely

## Reminder sender (cron)
- ✅ random visitor cannot trigger it
- ✅ Vercel scheduler can run it
- ✅ wording in emails is escaped (no HTML injection)
- ✅ every email has an unsubscribe header
- ✅ never sends twice in one day
- ✅ with CRON_SECRET: wrong secret refused

## Link preview page
- ✅ admin wording is escaped in the preview page

## Location alerts (api/nearby)
- ✅ bad location refused
- ✅ unknown place types refused
- ✅ exact location never leaves our server (rounded to ~1 km first)
- ✅ only the asked-for kinds come back
- ✅ cached per area: nearby people share one lookup
- ✅ nothing about the person is stored (only area cache keys)
- ✅ bad contact refused
- ✅ partner invite: a spammy "name" is dropped
- ✅ partner must agree: they get a code to share only if they want to
- ✅ 5 wrong codes and the code is thrown away
- ✅ right code gives the phone a contact token
- ✅ token stored only as a hash
- ✅ alert goes out to verified contacts
- ✅ alert never includes a location
- ✅ at most one alert every 10 minutes per contact
- ✅ made-up place types are not used in messages
- ✅ contact can be removed
- ✅ site-wide daily cap on invites (stops texting abuse)

## Cross-site access (CORS)
- ✅ other websites get no access
- ✅ phone app (capacitor://localhost) gets access
- ✅ phone app (https://localhost) gets access
- ✅ no cookies or credentials allowed cross-site
- ✅ preflight answered
- ✅ admin is not open to other origins

## Security headers (vercel.json)
- ✅ HTTPS forced (HSTS, 2 years)
- ✅ no MIME sniffing
- ✅ cannot be framed (clickjacking)
- ✅ referrer trimmed
- ✅ camera, mic, location switched off
- ✅ admin page not cached or indexed

## Content security policy (pages)
- ✅ admin.html: has a policy
- ✅ admin.html: no inline or eval scripts allowed
- ✅ admin.html: plugins blocked, base locked
- ✅ admin.html: no inline <script> blocks
- ✅ admin.html: no inline event handlers
- ✅ index.html: has a policy
- ✅ index.html: no inline or eval scripts allowed
- ✅ index.html: plugins blocked, base locked
- ✅ index.html: no inline <script> blocks
- ✅ index.html: no inline event handlers
- ✅ privacy.html: has a policy
- ✅ privacy.html: no inline or eval scripts allowed
- ✅ privacy.html: plugins blocked, base locked
- ✅ privacy.html: no inline <script> blocks
- ✅ privacy.html: no inline event handlers
- ✅ terms.html: has a policy
- ✅ terms.html: no inline or eval scripts allowed
- ✅ terms.html: plugins blocked, base locked
- ✅ terms.html: no inline <script> blocks
- ✅ terms.html: no inline event handlers

## Public files: no secrets, no outside code
- ✅ no secrets in any public file
- ✅ no code loaded from unpkg/CDNs
- ✅ no third-party font requests (privacy)
- ✅ no eval / new Function
- ✅ three.js is the latest (bundled r188, latest r188)

## Phone app project
- ✅ web debugging off in release (Android + iOS)
- ✅ no plain-http content allowed
- ✅ screens are bundled in the app (no remote server URL)
- ✅ Android: no cloud backup of private data
- ✅ Android: no cleartext traffic
- ✅ app bundle has no server code or admin page
- ✅ app bundle matches the website (app.js identical)
- ✅ no signing keys in the project
- ✅ all 9 app libraries are the latest version
- ✅ npm audit: 0 known vulnerabilities

## Website files
- ✅ no stray screenshots or files in the website folder

## Social links (admin settings)
- ✅ javascript: links refused
- ✅ link must really be on that network (no look-alikes)
- ✅ https only
- ✅ no hidden logins in links
- ✅ good links kept, duplicates dropped
- ✅ unknown networks ignored
- ✅ the 4 accounts to follow are there by default

## Phone app: blocking apps and place alerts
- ✅ Android blocker: only the system can start it
- ✅ Android blocker: cannot read what is on screen
- ✅ Android blocker: no typing or gestures for the person
- ✅ Android: no "see every app" permission (uses the home-screen list only)
- ✅ Android: place receiver is private
- ✅ native code only talks to daywon.space over https
- ✅ place alerts: circles are 50 yards (46 m)
- ✅ alerts never send a location (only the kind of place)
- ✅ contact tokens checked before use
- ✅ iPhone: explains why it asks for location
- ✅ iPhone: no always-on GPS background mode
- ✅ iPhone: Screen Time permission only added once Apple approves
- ✅ iPhone: plugins registered

## Browser extensions
- ✅ built for Chrome/Edge/Opera/Brave, Firefox and Safari
- ✅ Manifest V3 everywhere
- ✅ Firefox: says it collects no data
- ✅ no access to all sites unless the person allows it
- ✅ only the permissions it needs
- ✅ no outside scripts, eval or innerHTML
- ✅ banking and food delivery sites can be blocked
