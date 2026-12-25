// Day Won: the whole page. Loaded by index.html. three.js is vendored in /vendor (update: tools/update-three.sh).
import * as THREE from './vendor/three.min.js';
{
/* ============ constants & data ============ */
// Where are we running? NATIVE = the iOS/Android app (Capacitor). APPMODE = app screens with a bottom tab bar:
// the native app, the website added to a home screen, or any page opened with ?app.
const NATIVE = !!window.Capacitor?.isNativePlatform?.();
const SITE = 'https://www.daywon.space';
const API = NATIVE ? SITE : '';                       // the app's files are on the phone; the server is the website
const NET = NATIVE || location.protocol.startsWith('http');
const APPMODE = NATIVE || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || /[?&]app\b/.test(location.search);
document.documentElement.classList.toggle('appm', APPMODE); document.documentElement.classList.toggle('native', NATIVE);
if (APPMODE) document.documentElement.dataset.scr = 'home';
const Cap = n => window.Capacitor?.Plugins?.[n];
const haptic = (style = 'MEDIUM') => { try { Cap('Haptics')?.impact({style}); } catch {} };
const makeClock = () => { const t0 = performance.now(); return { getElapsedTime: () => (performance.now() - t0) / 1000 }; };
const GOOGLE_CLIENT_ID = NATIVE ? '' : '1059822109528-c3i8gojp379fcc79hr632pggpo6hl9q8.apps.googleusercontent.com'; // set this when hosting on your own domain to enable Google sign-in
// Chip settings. The admin page (/admin.html) overrides these for everyone; edit them here to change the built-in defaults.
const BRAND0 = { c1:'#5175ff', c2:'#0e2ac5', c3:'#020b40', ink:'#ffffff', text:'1' };
const DEFAULTS = { enabled:true, visitorChips:11, userMaxChips:30, chipSize:1, fallSpeed:1, hideWhileTyping:true,
  dailyCheckin:true, calculator:true, appBlocker:true, reels:true, tips:true, partner:true,
  supporterNote:"It's strongly recommended to do this with a peer mentor, sponsor, partner or someone who supports you. Sit down together for these questions if you can.",
  brand:BRAND0, iconV:0, socials:{}, follow:["https://www.instagram.com/drsamanthaharte/", "https://www.instagram.com/mocktailsandmarathons/", "https://www.instagram.com/midlife.mentor/", "https://www.instagram.com/campsoberfest/"] };
let CFG = {...DEFAULTS};
// Logos (Simple Icons, CC0; LinkedIn's is drawn here). Links are set on the admin page.
const SOC = {"x": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z\"/></svg>", "instagram": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077\"/></svg>", "facebook": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z\"/></svg>", "linktree": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m13.73635 5.85251 4.00467-4.11665 2.3248 2.3808-4.20064 4.00466h5.9085v3.30473h-5.9365l4.22865 4.10766-2.3248 2.3338L12.0005 12.099l-5.74052 5.76852-2.3248-2.3248 4.22864-4.10766h-5.9375V8.12132h5.9085L3.93417 4.11666l2.3248-2.3808 4.00468 4.11665V0h3.4727zm-3.4727 10.30614h3.4727V24h-3.4727z\"/></svg>", "tiktok": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z\"/></svg>", "youtube": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z\"/></svg>", "threads": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z\"/></svg>", "linkedin": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z\"/></svg>", "link": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a1 1 0 1 1 1.4 1.4L12 13.4a1 1 0 0 1-1.4 0zM7.8 16.2a3 3 0 0 1 0-4.2l1.4-1.4 1.4 1.4-1.4 1.4a1 1 0 0 0 1.4 1.4l1.4-1.4 1.4 1.4-1.4 1.4a3 3 0 0 1-4.2 0zm5.6-5.6-1.4-1.4 1.4-1.4a3 3 0 0 1 4.2 4.2l-1.4 1.4-1.4-1.4 1.4-1.4a1 1 0 0 0-1.4-1.4z\"/></svg>"};
const SOCIALS = [['x','X'],['instagram','Instagram'],['facebook','Facebook'],['linkedin','LinkedIn'],['linktree','Linktree']];
/* Words the admin can change (Admin, "Words on the site"). Each T() call holds the original wording.
   After editing T() keys or data-tx elements, rebuild text.js with tools/build-text.mjs. */
const T = (k, fb) => { const v = CFG.text?.[k]; return typeof v === 'string' ? v : fb; };
const Th = (k, fb) => esc(T(k, fb)).replace(/\n/g, '<br>');
const Tf = (k, fb, o) => T(k, fb).replace(/\{(\w+)\}/g, (m, x) => x in o ? o[x] : m);
function applyText(){
  $$('[data-tx]').forEach(el => { if (el.dataset.tx0 == null) el.dataset.tx0 = el.innerHTML;
    const v = CFG.text?.[el.dataset.tx]; el.innerHTML = typeof v === 'string' ? esc(v).replace(/\n/g, '<br>') : el.dataset.tx0; });
  if (APPMODE) { const ci = $('[data-tx="chips.intro"]'); if (ci) ci.innerHTML = Th('chips.intro.app', 'Every sober day earns a chip for your case. A slip starts the count over, and your plan starts over with it.'); }
  Object.entries(ADD).forEach(([k, v]) => { v.l0 ??= v.l; v.l = T('add.' + k, v.l0); });
  Object.entries(TRIG).forEach(([k, v]) => { v.l0 ??= v[0]; v[0] = T('trig.' + k, v.l0); });
}
const CHIP_FACES = [['1','DAY'],['24','HOURS'],['30','DAYS'],['60','DAYS'],['90','DAYS'],['6','MONTHS'],['9','MONTHS'],['1','YEAR'],['2','YEARS'],['5','YEARS'],['10+','YEARS']];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const IC = {
  arrow:'<svg class="i" viewBox="0 0 24 24"><path d="M7 7h10v10M7 17 17 7"/></svg>',
  chev:'<svg class="i" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
  phone:'<svg class="i" viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/></svg>',
  lock:'<svg class="i" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  copy:'<svg class="i" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  trash:'<svg class="i" viewBox="0 0 24 24"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  bell:'<svg class="i" viewBox="0 0 24 24"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  edit:'<svg class="i" viewBox="0 0 24 24"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  users:'<svg class="i" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
};

const COUNTRIES = {
  US:{name:'United States',cur:'$',emergency:'911',postal:'ZIP code',region:'State',
    crisis:{n:'988 Suicide & Crisis Lifeline',p:'988',d:'Call or text, any hour',u:'https://988lifeline.org'},
    lines:[{n:'SAMHSA National Helpline',p:'1-800-662-4357',u:'https://www.samhsa.gov/find-help/helplines/national-helpline',d:'Free, confidential treatment referral, 24/7'},
           {n:'FindTreatment.gov',u:'https://findtreatment.gov',d:'Licensed treatment near your ZIP'}],
    quit:{n:'Quitline (1-800-QUIT-NOW)',p:'1-800-784-8669',d:'Free help to quit nicotine'},
    gamble:{n:'1-800-GAMBLER',p:'1-800-426-2537',d:'Gambling helpline'},
    eat:{n:'ANAD Eating Disorders Helpline',p:'1-888-375-7767',u:'https://anad.org/get-support/eating-disorders-helpline/',d:'Free peer support, weekdays'},
    holidays:[['07-04','the Fourth of July']]},
  CA:{name:'Canada',cur:'$',emergency:'911',postal:'Postal code',region:'Province',
    crisis:{n:'9-8-8 Suicide Crisis Helpline',p:'988',d:'Call or text, any hour',u:'https://988.ca'},
    lines:[{n:'Health Canada: get help with substance use',u:'https://www.canada.ca/en/health-canada/services/substance-use/get-help/get-help-here.html',d:'Services in every province and territory'}],
    eat:{n:'NEDIC Helpline',p:'1-866-633-4220',u:'https://nedic.ca',d:'Eating disorder information and support'},
    holidays:[['07-01','Canada Day']]},
  GB:{name:'United Kingdom',cur:'£',emergency:'999',postal:'Postcode',region:'Region',
    crisis:{n:'Samaritans',p:'116 123',d:'Free, any hour',u:'https://www.samaritans.org'},
    lines:[{n:'FRANK',p:'0300 123 6600',u:'https://www.talktofrank.com',d:'Drug advice, 24/7'},{n:'Drinkline',p:'0300 123 1110',d:'Alcohol support'},{n:'NHS 111',p:'111',d:'Urgent medical advice'}],
    quit:{n:'NHS Smokefree helpline',p:'0300 123 1044',d:'Help to quit'},
    gamble:{n:'National Gambling Helpline',p:'0808 8020 133',d:'Free, 24/7'},eat:{n:'Beat Helpline',p:'0808 801 0677',u:'https://www.beateatingdisorders.org.uk',d:'Eating disorder support, free'},holidays:[]},
  IE:{name:'Ireland',cur:'€',emergency:'112 or 999',postal:'Eircode',region:'County',
    crisis:{n:'Samaritans',p:'116 123',d:'Free, any hour',u:'https://www.samaritans.org'},
    lines:[{n:'HSE Drugs and Alcohol Helpline',p:'1800 459 459',u:'https://www.drugs.ie',d:'Free and confidential'}],holidays:[['03-17',"St Patrick's Day"]]},
  AU:{name:'Australia',cur:'$',emergency:'000',postal:'Postcode',region:'State',
    crisis:{n:'Lifeline',p:'13 11 14',d:'Any hour',u:'https://www.lifeline.org.au'},
    lines:[{n:'National Alcohol and Other Drug Hotline',p:'1800 250 015',d:'Free, 24/7'}],
    quit:{n:'Quitline',p:'13 78 48',d:'Help to quit'},gamble:{n:'Gambling Help',p:'1800 858 858',d:'Free, 24/7'},eat:{n:'Butterfly Foundation',p:'1800 33 4673',u:'https://butterfly.org.au',d:'Eating disorder helpline'},holidays:[['01-26','Australia Day']]},
  NZ:{name:'New Zealand',cur:'$',emergency:'111',postal:'Postcode',region:'Region',
    crisis:{n:'Need to talk?',p:'1737',d:'Call or text, any hour',u:'https://1737.org.nz'},
    lines:[{n:'Alcohol Drug Helpline',p:'0800 787 797',d:'Free, 24/7'}],
    quit:{n:'Quitline',p:'0800 778 778',d:'Help to quit'},gamble:{n:'Gambling Helpline',p:'0800 654 655',d:'Free, 24/7'},holidays:[]},
  MX:{name:'Mexico',cur:'$',emergency:'911',postal:'Código postal',region:'Estado',
    crisis:{n:'Línea de la Vida',p:'800 911 2000',d:'Crisis and addiction help, 24/7'},lines:[],holidays:[['09-16','Independence Day']]},
  IN:{name:'India',cur:'₹',emergency:'112',postal:'PIN code',region:'State',
    crisis:{n:'Tele-MANAS',p:'14416',d:'Mental health support, 24/7'},
    lines:[{n:'National Drug De-addiction Helpline',p:'14446',d:'Toll-free'}],holidays:[]},
  OTHER:{name:'Another country',cur:'',emergency:'your local emergency number (112 works in many countries)',postal:'Postal code',region:'Region',
    crisis:{n:'Find A Helpline',u:'https://findahelpline.com',d:'Free crisis lines in many countries'},lines:[],holidays:[]},
};
const SECULAR = [{n:'SMART Recovery',s:'SMART',u:'https://meetings.smartrecovery.org'},{n:'Recovery Dharma',s:'Recovery Dharma',u:'https://recoverydharma.org'},{n:'LifeRing',s:'LifeRing',u:'https://lifering.org'}];
const ADD = {
  alcohol:{l:'Alcohol',w:'drinking',fel:[{n:'Alcoholics Anonymous',s:'AA',u:'https://www.aa.org/find-aa'}],fam:{n:'Al-Anon',u:'https://al-anon.org'},meds:'naltrexone or acamprosate',
    clear:'Pour out or give away every drink in the house.',place:'bars',rp:['Alcohol','Treat the first drink as the first link in the chain. No bars early on. Keep a drink you like in your hand.','"No thanks, I\'m not drinking."']},
  opioids:{l:'Opioids or fentanyl',w:'using',fel:[{n:'Narcotics Anonymous',s:'NA',u:'https://www.na.org/meetingsearch/'}],fam:{n:'Nar-Anon',u:'https://www.nar-anon.org'},meds:'buprenorphine, methadone or naltrexone',
    clear:'Delete dealer numbers and get rid of anything you use with.',place:'old using spots',rp:['Opioids','Block dealers. Never use alone. Keep naloxone near. If you have pain, ask a doctor for non-opioid options.','"I\'m in recovery. I need another option."']},
  cocaine:{l:'Cocaine or crack',w:'using',fel:[{n:'Cocaine Anonymous',s:'CA',u:'https://ca.org/meetings/'}],fam:{n:'Nar-Anon',u:'https://www.nar-anon.org'},
    clear:'Delete dealer numbers and block using friends.',place:'clubs or old using spots',rp:['Cocaine','Block and delete dealers and using friends. Carry little cash. Set a low ATM limit.','"I\'m done with that. Don\'t ask me again."']},
  meth:{l:'Meth',w:'using',fel:[{n:'Crystal Meth Anonymous',s:'CMA',u:'https://www.crystalmeth.org'}],fam:{n:'Nar-Anon',u:'https://www.nar-anon.org'},
    clear:'Delete dealer numbers and party apps, and get rid of anything you use with.',place:'party scenes',rp:['Meth','Block dealers and using friends, stay out of party scenes and apps, and sleep on a schedule.','"I\'m not doing that anymore."']},
  cannabis:{l:'Cannabis',w:'smoking',fel:[{n:'Marijuana Anonymous',s:'MA',u:'https://marijuana-anonymous.org'}],
    clear:'Throw out your stash, grinders, papers and vapes.',place:'smoke spots',rp:['Cannabis','Change the evening routine it was part of. Keep your hands and mind busy after dinner.','"I\'m taking a break. It\'s going well."']},
  benzos:{l:'Benzos or sleeping pills',w:'using',fel:[{n:'Narcotics Anonymous',s:'NA',u:'https://www.na.org/meetingsearch/'}],fam:{n:'Nar-Anon',u:'https://www.nar-anon.org'},
    clear:'Keep only what a doctor prescribes and give extras to a pharmacy.',place:'old sources',rp:['Pills','Keep only what your doctor prescribes, held by someone else if you can.','"I take only what\'s prescribed."']},
  nicotine:{l:'Nicotine or vaping',w:'smoking',fel:[{n:'Nicotine Anonymous',s:'NicA',u:'https://nicotine-anonymous.org'}],
    clear:'Throw out vapes, cigarettes, lighters and ashtrays, and clean the car.',place:'smoke breaks',rp:['Nicotine','Delay five minutes, drink water, breathe deep. Change the coffee or after-meal routine.','"I don\'t smoke anymore."']},
  gambling:{l:'Gambling',w:'gambling',fel:[{n:'Gamblers Anonymous',s:'GA',u:'https://www.gamblersanonymous.org'}],fam:{n:'Gam-Anon',u:'https://www.gam-anon.org'},
    clear:'Delete betting apps, self-exclude from casinos and sites, and ask your bank to block gambling payments.',place:'casinos or betting apps',rp:['Gambling','Self-exclude, block betting sites and don\'t carry cards you can bet with.','"I don\'t bet. Not even small."']},
  sex:{l:'Sex or porn',w:'acting out',fel:[{n:'Sex Addicts Anonymous',s:'SAA',u:'https://saa-recovery.org'},{n:'Sex and Love Addicts Anonymous',s:'SLAA',u:'https://slaafws.org'}],fam:{n:'S-Anon',u:'https://www.sanon.org'},
    clear:'Delete hookup and porn apps, add blockers on every device and give the passcode to someone you trust.',place:'strip clubs or hookup apps',rp:['Porn and sex','Phone charges outside the bedroom. Blockers on every device, passcode held by a sponsor or friend. Leave hookup apps deleted.','"Close it, stand up, leave the room."']},
  gaming:{l:'Gaming or screens',w:'gaming',fel:[{n:'Internet and Technology Addicts Anonymous',s:'ITAA',u:'https://internetaddictsanonymous.org'}],
    clear:'Uninstall the games and set app limits on every device.',place:'late-night screens',rp:['Gaming and screens','Uninstall the games, use app limits and keep devices out of the bedroom.','"Close it. Go outside for ten minutes."']},
  food:{l:'Food or binge eating',w:'bingeing',fel:[{n:'Overeaters Anonymous',s:'OA',u:'https://oa.org/find-a-meeting/'},{n:'Food Addicts in Recovery Anonymous',s:'FA',u:'https://www.foodaddicts.org'}],
    clear:'Keep binge foods out of the house for now, delete saved cards from delivery apps, and plan meals so you never go too long hungry.',place:'drive-thrus or late-night delivery',rp:['Food','Eat regular meals and planned snacks every 3 to 4 hours. Skipping meals and strict diets set up binges. Don\'t shop hungry.','"I\'m good, I already ate."']},
  other:{l:'Something else',w:'using',fel:[],clear:'Remove the things that make it easy, from your home and your phone.',place:'the usual places',rp:null},
};
const TRIG = {
  stress:['Stress','Stress','Take a 20 minute break, breathe slowly, then pick the next small task.','"One thing at a time."'],
  lonely:['Loneliness','Loneliness','Go where people are sober: arrive at a meeting early so you can talk.','"I\'m new. Can I get your number?"'],
  bored:['Boredom','Boredom','Keep a list of five things that take 30+ minutes: gym, cooking, a long walk, a meeting, calling family.','My five: ____'],
  conflict:['Fights','Fights or stress at home','Take a 20 minute break, say when you\'ll be back, call someone, then return.','"I need 20 minutes. I\'m coming back."'],
  money:['Payday','Payday and money','Move money to bills or savings the same day. Keep little cash on you.','"My money already has a job."'],
  weekend:['Weekends','Weekends','Book plans with sober people before Friday.','"My weekend is already full."'],
  party:['Parties, holidays','Parties and holidays','Own ride, set a leave time, text someone when you arrive and leave. Skipping is fine.','"I\'ve got an early morning. Heading out."'],
  people:['Certain people','Certain people','Block or mute them for now. Have a one-line exit ready.','"I can\'t hang out right now."'],
  tired:['Tired or hungry','Hungry, angry, lonely, tired','Check all four before acting on anything. Fix the one that\'s true: eat, step away, call, sleep.','"Which one is it?"'],
  celebrate:['Good news','Celebrating','Celebrate with something new: a meal out, a trip, a small gift for yourself.','"I earned this, and I earned my chip."'],
  social:['Social media','Social media','Mute accounts that pull you back. Phone out of the bedroom.','"Not today."'],
  pain:['Pain','Physical pain','Tell your doctor you\'re in recovery and ask for non-addictive options.','"I need a plan that protects my recovery."'],
  shame:['Shame','Shame','Tell a safe person within a day. Judge the action, not your worth.','"I did something I regret. I\'m not hiding it."'],
};
const FACTS = [
  {k:'stat',t:'Fewer than 1 in 4 people in the US who need treatment for substance use get any in a given year. You just started yours.',s:'SAMHSA, National Survey on Drug Use and Health'},
  {k:'fact',t:'Most cravings rise, peak and fade within about 15 to 30 minutes. Every one you outlast teaches your brain that it can.',s:'Urge-surfing and relapse prevention guidance'},
  {k:'stat',t:'About 22 million American adults, roughly 1 in 11, once had a serious alcohol or drug problem and no longer do.',s:'Kelly et al., Drug and Alcohol Dependence, 2017'},
  {k:'stat',t:'Relapse rates for addiction (40 to 60%) are similar to those for asthma and high blood pressure. A slip means adjust the plan, not quit it.',s:'McLellan et al., JAMA, 2000; NIDA'},
  {k:'stat',t:'In a 2020 Cochrane review of 27 studies, AA and 12-step programs led to more continuous abstinence than other established treatments.',s:'Kelly, Humphreys & Ferri, Cochrane, 2020'},
  {fixed:1,k:'stat',t:'On average a new habit takes about 66 days to feel automatic. You are on day 6 of building one.',s:'Lally et al., European Journal of Social Psychology, 2010'},
  {fixed:1,k:'stat',t:'One week. In a 16-year study, people who stayed in mutual-help groups longer had better long-term outcomes.',s:'Moos & Moos, Journal of Clinical Psychology, 2006'},
  {k:'fact',t:'Even ten minutes of brisk movement can lower cravings for nicotine, alcohol and other drugs for a while afterwards.',s:'Systematic reviews of exercise and craving'},
  {k:'stat',t:'Small rewards for clean days, called contingency management, are among the most effective treatments for stimulant use. Your chips run on the same idea.',s:'Bolívar et al., JAMA Psychiatry, 2021'},
  {k:'stat',t:'Brain scans of people who quit meth showed dopamine function recovering substantially after about 14 months. The brain heals with time.',s:'Volkow et al., Journal of Neuroscience, 2001'},
  {k:'fact',t:'Short sleep raises cravings and lowers self-control. A steady bedtime is one of the cheapest relapse defenses there is.',s:'Sleep and addiction research'},
  {k:'stat',t:'Writing about hard feelings for 15 to 20 minutes over a few days has been shown to lower stress and doctor visits.',s:'Pennebaker, expressive writing studies'},
  {k:'stat',t:'People who kept a weekly gratitude list for 10 weeks felt more optimistic and exercised more than those who didn\'t.',s:'Emmons & McCullough, 2003'},
  {fixed:1,k:'fact',t:'Two weeks. Hungry, angry, lonely, tired: those four are behind a lot of slips, and checking them takes ten seconds.',s:'HALT, a common recovery tool'},
  {k:'stat',t:'A year after treatment, mindfulness-based relapse prevention cut heavy drinking and drug use more than usual aftercare.',s:'Bowen et al., JAMA Psychiatry, 2014'},
  {k:'stat',t:'People in recovery who helped others were less likely to relapse in the following year. Helping helps the helper.',s:'Pagano et al., Journal of Studies on Alcohol, 2004'},
  {k:'stat',t:'Skills learned in therapy like CBT tend to hold, and even grow, in the year after treatment ends.',s:'Carroll et al., Archives of General Psychiatry, 1994'},
  {k:'stat',t:'A 90-minute walk in nature lowered rumination and activity in a brain region tied to it.',s:'Bratman et al., PNAS, 2015'},
  {k:'fact',t:'Sugar cravings are common early on while your reward system recalibrates. Keep fruit and real meals close.',s:'Common in early recovery'},
  {k:'stat',t:'Music you love releases dopamine in the brain\'s reward system. No substance needed.',s:'Salimpoor et al., Nature Neuroscience, 2011'},
  {fixed:1,k:'stat',t:'Three weeks. Most people who resolve an addiction make more than one serious try first; in one national study the median was two.',s:'Kelly et al., Alcoholism: Clinical & Experimental Research, 2019'},
  {k:'stat',t:'Plans of the form "if X happens, then I\'ll do Y" make people noticeably more likely to follow through, across 94 studies.',s:'Gollwitzer & Sheeran, 2006'},
  {k:'fact',t:'A craving is a cue, not a command. Each time you don\'t act on one, the link between the trigger and the urge weakens.',s:'Cue extinction'},
  {k:'fact',t:'Low blood sugar can feel a lot like a craving. Eating every three to four hours takes some urges off the table.',s:'Common recovery guidance'},
  {fixed:1,k:'fact',t:'Twenty-five days. Look at what you\'ve kept: money, mornings, memory. It adds up fast.',s:'Your own numbers'},
  {k:'fact',t:'Sleep usually keeps improving for weeks to months after people stop drinking or using.',s:'Sleep and recovery research'},
  {k:'fact',t:'Going to meetings at least weekly in early recovery is linked with staying sober longer than going rarely.',s:'Mutual-help research'},
  {k:'stat',t:'Being kind to yourself after a mistake made people more motivated to fix it, not less.',s:'Breines & Chen, Personality and Social Psychology Bulletin, 2012'},
  {k:'stat',t:'Even for moderate drinkers, one month without alcohol improved blood pressure, insulin resistance and liver markers.',s:'Mehta et al., BMJ Open, 2018'},
  {fixed:1,k:'fact',t:'Thirty days. Many fellowships mark this with a chip of its own. Next up: 60, then 90.',s:'A milestone worth marking'},
];
const MILESTONE = {
  60:{k:'fact',t:'Sixty days. Two months of mornings, money and memories that are fully yours. Many fellowships hand out a chip for this one.',s:'A milestone worth marking'},
  90:{k:'fact',t:'Ninety days. "90 meetings in 90 days" is a long-standing recovery tradition because this is about when new routines start to feel like you.',s:'A milestone worth marking'},
  180:{k:'fact',t:'Six months. Half a year of choosing this, one day at a time. Tell someone who was there at day one.',s:'A milestone worth marking'},
  365:{k:'fact',t:'One year. A full lap of birthdays, holidays and hard days, all of them won.',s:'A milestone worth marking'},
};
const ADD_FACTS = {
  food:[{k:'stat',t:'Binge eating disorder is the most common eating disorder among US adults. Therapy such as CBT is a first-choice treatment.',s:'Udo & Grilo, Biological Psychiatry, 2018; NICE guideline NG69'},
        {k:'fact',t:'Skipping meals and strict dieting are among the most common binge triggers. Eating every 3 to 4 hours takes away much of the pull.',s:'CBT for eating disorders (Fairburn)'}],
};
const factFor = n => { const own = (S.profile?.addictions || []).flatMap(a => ADD_FACTS[a] || []);
  if (own.length && !MILESTONE[n] && n % 4 === 2 && !(n <= 30 && FACTS[n-1]?.fixed)) return own[Math.floor(n / 4) % own.length];
  return MILESTONE[n] || (n <= 30 ? FACTS[n-1] : (g => g[(n-31) % g.length])(FACTS.filter(f=>!f.fixed))); };
const LENGTHS = [['30','30 days'],['60','60 days'],['90','90 days'],['180','6 months'],['365','1 year']];
const planLen = p => Math.max(30, Math.min(365, +(p?.length) || 30));
const THEMES = [
  {id:'roseGold',name:'Royal Blue & Pearl',d:'Hyper-distinct cobalt chips falling through soft white-slate gradients.',p:'#2F69FF',b:'#2F69FF',bg:'radial-gradient(circle at center,#ffffff 0%,#ecefff 35%,#c2d1ff 100%)'},
  {id:'pinkBlush',name:'Rose Blush & Crème',d:'Sweet candy pinks and juicy strawberry accents in a pearl studio.',p:'#FFA6B3',b:'#FFC5C2',bg:'radial-gradient(circle at center,#ffffff 0%,#fff3f2 35%,#ffd6d3 100%)'},
  {id:'voltLime',name:'Volt Lime & Slate',d:'Electric neon volt-lime against a clean white-slate horizon.',p:'#E1FC03',b:'#E1FC03',bg:'radial-gradient(circle at center,#ffffff 0%,#fbffe5 38%,#e8ff9c 100%)'},
  {id:'arcticBlue',name:'Arctic Sky & Crystal',d:'Cool arctic crystal blues with a translucent glass sheen.',p:'#96E5FF',b:'#96E5FF',bg:'radial-gradient(circle at center,#ffffff 0%,#effaff 35%,#c9f1ff 100%)'},
];
const BG_LIME = 'radial-gradient(circle at center,#ffffff 0%,#fbffe5 38%,#e8ff9c 100%)';
const BG_PINK = 'radial-gradient(circle at center,#ffffff 0%,#fff0f1 38%,#ffd1d5 100%)';

/* ============ dates ============ */
const pad = n => String(n).padStart(2,'0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y,m-1,d); };
const addDays = (s,n) => { const d = parse(s); d.setDate(d.getDate()+n); return ymd(d); };
const diff = (a,b) => Math.round((parse(b)-parse(a))/864e5);
const today = () => ymd(new Date());
const fmtDate = (s,o={weekday:'short',month:'short',day:'numeric'}) => parse(s).toLocaleDateString('en-US',o);

/* ============ state & storage ============ */
function freshMeta(){ return {visits:[], checkin:'', blocked:{}}; }
const S = { user:null, key:null, salt:null, guest:false, profile:null, log:{}, history:[], meta:freshMeta(), theme:'roseGold' };
const store = {
  get(k){ try { return localStorage.getItem(k); } catch { return null; } },
  set(k,v){ try { localStorage.setItem(k,v); return true; } catch { return false; } },
  del(k){ try { localStorage.removeItem(k); } catch {} },
};
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = buf => { const u = new Uint8Array(buf); let s=''; for (let i=0;i<u.length;i++) s += String.fromCharCode(u[i]); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const userId = async u => 'grounded.' + b64(await crypto.subtle.digest('SHA-256', enc.encode('grounded:' + u.trim().toLowerCase()))).replace(/[^a-z0-9]/gi,'').slice(0,28);
const derive = async (pw,salt) => crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:210000,hash:'SHA-256'},
  await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const seal = async obj => { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = await crypto.subtle.encrypt({name:'AES-GCM',iv},S.key,enc.encode(JSON.stringify(obj))); return {v:1,salt:b64(S.salt),iv:b64(iv),ct:b64(ct)}; };
const unseal = async (key,rec) => JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(rec.iv)},key,unb64(rec.ct))));
let saveT = 0;
const isGoogle = () => { try { return !!JSON.parse(store.get(S.user) || '{}').g; } catch { return false; } };
const save = () => { if (!S.key || !S.user) return; clearTimeout(saveT); saveT = setTimeout(async () => {
  const rec = await seal({profile:S.profile, log:S.log, history:S.history, meta:S.meta, theme:S.theme}); if (isGoogle()) rec.g = 1;
  if (!store.set(S.user, JSON.stringify(rec))) toast('This browser blocked saving. Copy a backup code from the Chips section.');
  queueShare();
}, 300); };
let themeSaved = store.get('grounded.theme'); if (THEMES.find(t=>t.id===themeSaved)) S.theme = themeSaved;

/* ============ UI helpers ============ */
const toast = (t, ms = 3200) => { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(()=>el.classList.remove('on'), ms); };
const dialog = (html, bind) => { $('#dlgCard').innerHTML = html; $('#dlg').classList.add('on'); bind?.($('#dlgCard')); };
const closeDlg = () => $('#dlg').classList.remove('on');
$('#dlg').addEventListener('click', e => { if (e.target.id === 'dlg') closeDlg(); });
const copyText = async (t) => { try { await navigator.clipboard.writeText(t); toast('Copied'); } catch {
  dialog(`<h3>Copy this</h3><p>Your browser blocked the copy button. Select the text and copy it yourself.</p><textarea readonly>${esc(t)}</textarea><button class="cta" data-x>Done<span class="orb">${IC.chev}</span></button>`, c => { c.querySelector('textarea').select(); c.querySelector('[data-x]').onclick = closeDlg; }); } };

/* ============ auth card ============ */
let authMode = 'create', gReady = false, gPending = null;
function renderAuth(){
  const el = $('#auth');
  if (S.user) {
    const st = stats();
    el.innerHTML = `<div class="welcome">
      <h3>${S.profile?.nick ? 'Welcome back, ' + esc(S.profile.nick) + '.' : 'Welcome back.'}</h3>
      <p class="fine" style="margin:0">${S.profile ? `Day ${Math.min(Math.max(st.dayNo,0),st.len) || 1} of ${st.len}. Mark today when it's done.` : 'Answer a few questions and your 30 days appear.'}</p>
      <div class="kpis"><div><b>${st.chips}</b><span>Chips</span></div><div><b>${st.streak}</b><span>Streak</span></div><div><b>${st.money}</b><span>Kept</span></div></div>
      <div class="row2">
        <button class="ghost dark" data-go="${S.profile?'s3':'s2'}">${S.profile?'Open my plan':'Start my plan'}</button>
        ${S.user && S.profile && CFG.dailyCheckin ? `<button class="ghost" id="todayBtn">Today</button>` : ''}
        ${S.profile ? `<button class="ghost" id="remind1">${IC.bell}Reminder</button>` : ''}
        ${CFG.partner ? `<button class="ghost" id="partnerBtn">${IC.users}${S.meta.share?.id ? 'Partner' : 'Invite a partner'}</button>` : ''}
        <button class="ghost" id="lockBtn">${IC.lock}Lock</button>
      </div>
      ${partnerNote()}</div>`;
    el.querySelector('#lockBtn')?.addEventListener('click', lock);
    el.querySelector('#remind1')?.addEventListener('click', reminderDlg);
    el.querySelector('#todayBtn')?.addEventListener('click', showToday);
    el.querySelector('#partnerBtn')?.addEventListener('click', partnerDlg);
    return;
  }
  const c = authMode === 'create';
  el.innerHTML = `
    ${S.profile && c ? `<div class="saveHead"><h3>Save your plan</h3><p class="fine" style="margin:0 0 14px">Your plan is ready but not saved yet. Lock it on this device so it's here next time.</p></div>` : !c ? `<div class="saveHead"><h3>Welcome back</h3><p class="fine" style="margin:0 0 14px">Unlock the plan you saved on this device.</p></div>` : ''}
    <div class="tabs"><button class="${c?'on':''}" data-m="create">Create account</button><button class="${c?'':'on'}" data-m="signin">Sign in</button></div>
    ${NATIVE ? '' : gPending ? `<div class="gTag">${IC.lock}<span>Signed in with Google. Enter the password you made before, one last time. After this, Google is all you need.</span></div>` : gReady ? `<div id="gWrap"></div>` : `<button class="google" id="gBtn" type="button"><svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Continue with Google</button>`}
    ${NATIVE ? '' : '<div class="or">or stay anonymous</div>'}
    <form id="authForm" novalidate>
      ${gPending ? `<input type="hidden" name="u" value="${esc(gPending.uname)}">` : `<label class="f"><span>Username (any name, not your real one)</span><input name="u" autocomplete="username" required minlength="3" maxlength="40"></label>`}
      <label class="f"><span>Password</span><input name="p" type="password" autocomplete="${c?'new-password':'current-password'}" required minlength="6"></label>
      ${c ? `<label class="f"><span>Confirm password</span><input name="p2" type="password" autocomplete="new-password" required></label>` : ''}
      <label class="check rem"><input type="checkbox" name="remember"> Keep me signed in on this device</label>
      <p class="msg" id="authMsg"></p>
      <button class="cta" type="submit">${c?'Create private account':'Unlock my plan'}<span class="orb">${IC.chev}</span></button>
    </form>
    <p class="fine">${GOOGLE_CLIENT_ID ? 'With Google, there\'s no username or password: Google tells this browser it\'s you, and nothing else. ' : ''}Saved only in this browser, locked with your password. No email, no real name. If you forget the password, the plan can't be recovered. "Keep me signed in" is for a phone or computer that's only yours: Lock or Quick exit turns it off.</p>`;
  el.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { authMode = b.dataset.m; renderAuth(); });
  el.querySelector('#gBtn')?.addEventListener('click', google);
  const gw = el.querySelector('#gWrap'); if (gw) try { window.google.accounts.id.renderButton(gw, {theme:'outline', size:'large', shape:'pill', text:'continue_with', width:Math.max(220, Math.min(336, (el.clientWidth || innerWidth - 32) - 44))}); } catch {}
  if (gPending) { const b = document.createElement('button'); b.type = 'button'; b.className = 'link'; b.textContent = 'Use a different account'; b.onclick = () => { gPending = null; renderAuth(); }; el.appendChild(b); }
  el.querySelector('#authForm').onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target), u = String(f.get('u')||'').trim(), p = String(f.get('p')||'');
    const msg = el.querySelector('#authMsg'); msg.className = 'msg';
    if (u.length < 3) return msg.textContent = 'Use at least 3 characters for the username.';
    if (p.length < 6) return msg.textContent = 'Use at least 6 characters for the password.';
    if (c && p !== f.get('p2')) return msg.textContent = "The passwords don't match.";
    const btn = e.target.querySelector('button'); btn.disabled = true; msg.className = 'msg ok'; msg.textContent = 'Locking it down…';
    try {
      const id = await userId(u); const raw = store.get(id);
      if (c) {
        if (raw) throw new Error('That username is already used on this device. Sign in instead.');
        S.salt = crypto.getRandomValues(new Uint8Array(16)); S.key = await derive(p, S.salt); S.user = id; if (!S.profile) { S.log = {}; S.history = []; S.meta = freshMeta(); }
        if (!store.set(id, JSON.stringify(await seal({profile:S.profile, log:S.log, history:S.history, meta:S.meta, theme:S.theme})))) toast('This browser blocks saving. Your plan lasts until you close the page, unless you copy a backup code.');
      } else {
        if (!raw) throw new Error('No account with that username on this device.');
        const rec = JSON.parse(raw); const salt = unb64(rec.salt); const key = await derive(p, salt);
        let data; try { data = await unseal(key, rec); } catch { throw new Error('Wrong password.'); }
        Object.assign(S, {user:id, key, salt, profile:data.profile, log:data.log||{}, history:data.history||[], meta:{...freshMeta(), ...(data.meta||{})}});
        if (data.theme && data.theme !== S.theme) setTheme(data.theme, false);
      }
      S.guest = false;
      if (gPending?.migrate) { await googleKey(); gPending = null; remember(); return afterAuth(); }
      gPending = null;
      if (f.get('remember')) remember(); else forget();
      afterAuth();
    } catch (err) { msg.className = 'msg'; msg.textContent = err.message; btn.disabled = false; }
  };
}
function google(){
  const msg = $('#authMsg'); msg.className = 'msg';
  msg.textContent = GOOGLE_CLIENT_ID ? "Google is still loading or was blocked. Try again in a moment, or use a private username." : "Google sign-in isn't switched on yet: the site owner needs to add a Google client ID. A private username works the same and keeps you anonymous.";
}
function initGoogle(){
  if (!GOOGLE_CLIENT_ID) return;
  const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
  s.onload = () => { try { window.google.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID, callback:onGoogle, auto_select:false, cancel_on_tap_outside:true}); gReady = true; if (!S.user) renderAuth(); } catch {} };
  document.head.appendChild(s);
}
async function onGoogle(r){
  let pl; try { pl = JSON.parse(atob(r.credential.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))); } catch { return toast('Google sign-in failed. Try again, or use a private username.'); }
  if (pl.aud !== GOOGLE_CLIENT_ID || !pl.sub) return toast('Google sign-in failed. Try again, or use a private username.');
  const uname = 'google-' + pl.sub, id = await userId(uname), raw = store.get(id);
  const gk = await Promise.race([idb.get('g:' + id), new Promise(r => setTimeout(() => r(null), 1500))]).catch(() => null);
  try {
    const rec = raw ? JSON.parse(raw) : null; const data = rec && gk?.key ? await unseal(gk.key, rec).catch(() => null) : null;
    if (data) {                         // returning: straight into the plan
      Object.assign(S, {user:id, key:gk.key, salt:unb64(rec.salt), profile:data.profile, log:data.log||{}, history:data.history||[], meta:{...freshMeta(), ...(data.meta||{})}});
      if (data.theme && data.theme !== S.theme) setTheme(data.theme, false);
    } else if (raw) {                   // made before Google sign-in skipped the password: ask for it once
      gPending = {uname, migrate:true}; authMode = 'signin'; renderAuth(); go('s5'); $('#authForm input[name=p]')?.focus(); return;
    } else {                            // new: keep whatever they already answered
      S.user = id; S.salt = crypto.getRandomValues(new Uint8Array(16)); if (!S.profile) { S.log = {}; S.history = []; S.meta = freshMeta(); }
      await googleKey();
    }
    S.guest = false; gPending = null; remember(); afterAuth(); toast(T('auth.google.in', "You're in with Google."));
  } catch { toast('Google sign-in failed on this device. Try again, or use a private username.'); }
}
// Gives a Google account its own random key, which never leaves this browser, and re-locks the plan with it.
async function googleKey(){
  S.key = await crypto.subtle.generateKey({name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
  await idb.set('g:' + S.user, {key:S.key});
  const rec = await seal({profile:S.profile, log:S.log, history:S.history, meta:S.meta, theme:S.theme}); rec.g = 1;
  if (!store.set(S.user, JSON.stringify(rec))) toast('This browser blocks saving. Your plan lasts until you close the page.');
}
function afterAuth(){ closeOnb(); renderAll(); if (S.user) { recordVisit(); pullPartnerMsgs(); } if (APPMODE && !(S.user && S.profile && CFG.dailyCheckin && S.meta.checkin !== today())) return go('home');
  if (S.user && S.profile && CFG.dailyCheckin && S.meta.checkin !== today()) showToday(); else go(S.profile ? 's3' : 's2'); }
function lock(){ forget(); closeToday(true); Object.assign(S,{user:null,key:null,salt:null,guest:false,profile:null,log:{},history:[],meta:freshMeta()}); authMode='signin'; renderAll(); }

/* quick exit */
const quickExit = () => { lock(); $('#cover').classList.add('on'); document.title = 'Reading list'; closeModal(); closeDlg(); };
$('#quickExit').onclick = quickExit;
$('#uncover').onclick = () => { $('#cover').classList.remove('on'); document.title = 'Day Won'; scrollTo(0,0); smooth.sync(); };
let lastEsc = 0;
addEventListener('keydown', e => { if (e.key !== 'Escape') return; const n = performance.now();
  if (n - lastEsc < 600) quickExit(); else { closeModal(); closeDlg(); closeDrawer(); } lastEsc = n; });

/* ============ questionnaire ============ */
const OPT = (name, list, multi) => `<div class="opts" data-name="${name}" ${multi?'data-multi':''}>${list.map(([v,l])=>`<button type="button" data-v="${v}">${esc(['addictions','triggers','apps'].includes(name) ? l : T(`q.${name}.${v}`, l))}</button>`).join('')}</div>`;
const STEPS = 4; let qStep = 0;
function renderQuiz(){
  const el = $('#quiz');
  const C = Object.entries(COUNTRIES).map(([k,v])=>`<option value="${k}">${v.name}</option>`).join('');
  el.innerHTML = `
    <div class="qtop"><span id="qCount">Step 1 of 4</span><span>${S.profile ? Th('q.editing', 'Editing your answers') : Th('q.time', '3–5 minutes')}</span></div>
    <div class="qbar"><i id="qBar"></i></div>
    <form id="qForm" novalidate>
    <div class="qstep on">
      ${CFG.supporterNote ? `<div class="mentor"><span class="orb">${IC.users}</span><span>${esc(CFG.supporterNote)}</span></div>` : ''}
      <h3>${Th('q.step1.title', 'Where you are')}</h3><p>${Th('q.step1.intro', 'So the plan points to meetings, clinics and helplines you can actually reach.')}</p>
      <label class="f"><span>${Th('q.nick.label', 'What should we call you? (optional, a nickname is fine)')}</span><input name="nick" maxlength="30" autocomplete="off"></label>
      <div class="two">
        <label class="f"><span>${Th('q.country.label', 'Country')}</span><select name="country">${C}</select></label>
        <label class="f"><span id="postalL">ZIP code</span><input name="postal" maxlength="12" autocomplete="off"></label>
        <label class="f"><span id="regionL">State</span><input name="region" maxlength="40" autocomplete="off"></label>
        <label class="f"><span>${Th('q.city.label', 'City or town (optional)')}</span><input name="city" maxlength="50" autocomplete="off"></label>
      </div>
      <div class="q"><span>${Th('q.age.q', 'Your age')}</span>${OPT('age',[['u18','Under 18'],['18','18–25'],['26','26–40'],['41','41–60'],['60','Over 60']])}</div>
    </div>
    <div class="qstep">
      <h3>${Th('q.step2.title', 'What you\'re stepping away from')}</h3><p>${Th('q.step2.intro', 'Choose one or several. The plan covers all of them.')}</p>
      <div class="q"><span>${Th('q.addictions.q', 'Addictions')} <em>${Th('q.addictions.hint', '(pick all that apply)')}</em></span>${OPT('addictions',Object.entries(ADD).map(([k,v])=>[k,v.l]),true)}</div>
      <div class="q"><span>${Th('q.years.q', 'How long has it been a problem?')}</span>${OPT('years',[['lt1','Under a year'],['1to3','1–3 years'],['3to10','3–10 years'],['10p','Over 10 years']])}</div>
      <div class="q"><span>${Th('q.freq.q', 'How often, lately?')}</span>${OPT('freq',[['daily','Every day'],['most','Most days'],['weekends','Weekends'],['binges','In binges']])}</div>
      <div class="q"><span>${Th('q.hours.q', 'On a day you use, how many hours does it take up?')} <em>${Th('q.hours.hint', '(count the time using plus the time it takes to feel like yourself again)')}</em></span>${OPT('hours',[['1','About 1'],['2','2–3'],['5','4–6'],['8','Most of the day']])}</div>
      <div class="q" id="qDrinks"><span>${Th('q.drinks.q', 'Drinks in a typical week')} <em>${Th('q.drinks.hint', '(one drink = a beer, a glass of wine or a shot)')}</em></span>${OPT('drinks',[['lt7','Under 7'],['7','7–14'],['15','15–25'],['25','More than 25']])}</div>
      <label class="f"><span>${Th('q.start.label', 'Day 1 of your plan (your sober date). Already sober? Pick the day you stopped and you\'ll get a chip for every day since.')}</span><input type="date" name="start"></label>
      <div class="q"><span>${Th('q.length.q', 'How long a plan?')}</span>${OPT('length',LENGTHS)}</div>
    </div>
    <div class="qstep">
      <h3>${Th('q.step3.title', 'Your life right now')}</h3><p>${Th('q.step3.intro', 'Nobody sees this but you.')}</p>
      <div class="q"><span>${Th('q.support.q', 'Who\'s in your corner?')} <em>${Th('q.support.hint', '(pick all that apply)')}</em></span>${OPT('support',[['partner','A partner'],['family','Family'],['friend','A friend'],['sponsor','A sponsor or coach'],['none','Nobody yet']],true)}</div>
      <label class="f"><span>${Th('q.supportName.label', 'Their first name (optional)')}</span><input name="supportName" maxlength="30" autocomplete="off"></label>
      <div class="q"><span>${Th('q.treatment.q', 'Treatment')}</span>${OPT('treatment',[['now','In treatment now'],['past','Used to be'],['never','Never']])}</div>
      <div class="q"><span>${Th('q.attempts.q', 'Have you tried to quit before?')}</span>${OPT('attempts',[['first','This is my first try'],['few','Once or twice'],['many','Many times']])}</div>
      <div class="q"><span>${Th('q.mental.q', 'Anything else you\'re dealing with?')} <em>${Th('q.mental.hint', '(optional)')}</em></span>${OPT('mental',[['depression','Depression'],['anxiety','Anxiety'],['trauma','Trauma'],['sleep','Trouble sleeping'],['pain','Chronic pain']],true)}</div>
      <label class="f"><span>${Th('q.spend.label', 'Roughly what did it cost you a week? (optional, for your savings)')}</span><input name="spend" type="number" min="0" step="1" inputmode="numeric"></label>
    </div>
    <div class="qstep">
      <h3>${Th('q.step4.title', 'Your triggers and style')}</h3><p>${Th('q.step4.intro', 'We\'ll flag the days and hours that need a plan.')}</p>
      <div class="q"><span>${Th('q.triggers.q', 'What usually sets it off?')} <em>${Th('q.triggers.hint', '(pick all that apply)')}</em></span>${OPT('triggers',Object.entries(TRIG).map(([k,v])=>[k,v[0]]),true)}</div>
      <div class="q"><span>${Th('q.riskTime.q', 'Your riskiest times of day')} <em>${Th('q.riskTime.hint', '(pick all that apply)')}</em></span>${OPT('riskTime',[['mornings','Mornings'],['afternoons','Afternoons'],['evenings','Evenings'],['late nights','Late nights']],true)}</div>
      <div class="q"><span>${Th('q.style.q', 'Meeting style')}</span>${OPT('style',[['12step','12-step'],['secular','Non-12-step'],['both','Both'],['unsure','Not sure']])}</div>
      <div class="q"><span>${Th('q.format.q', 'Meetings')}</span>${OPT('format',[['inperson','In person'],['online','Online'],['both','Both']])}</div>
      ${CFG.appBlocker ? `<div class="q"><span>${Th('q.apps.q', 'Apps you use for it')} <em>${Th('q.apps.hint', '(we\'ll show you how to block them)')}</em></span>${OPT('apps',APPS.map(a=>[a.k,a.n]),true)}</div>
      <label class="f"><span>${Th('q.otherApps.label', 'Other apps or sites (optional, separate with commas)')}</span><input name="otherApps" maxlength="200" autocomplete="off"></label>` : ''}
    </div>
    <p class="msg" id="qMsg"></p>
    <div class="qnav"><button type="button" class="ghost" id="qBack">${Th('q.back', 'Back')}</button><button type="submit" class="cta" id="qNext">Next<span class="orb">${IC.chev}</span></button></div>
    </form>`;
  const f = el.querySelector('#qForm');
  const p0 = S.profile || {country:'US',age:'26',addictions:[],years:'1to3',freq:'most',start:today(),length:'30',hours:'2',support:[],treatment:'never',attempts:'first',mental:[],triggers:[],riskTime:[],style:'both',format:'both'};
  const p = {length:'30', ...p0};
  ['nick','country','postal','region','city','start','supportName','spend','otherApps'].forEach(k => { if (p[k] != null && f[k]) f[k].value = p[k]; });
  el.querySelectorAll('.opts').forEach(o => {
    const v = p[o.dataset.name], multi = o.hasAttribute('data-multi');
    o.querySelectorAll('button').forEach(b => { if (multi ? arr(v).includes(b.dataset.v) : v === b.dataset.v) b.classList.add('on');
      b.onclick = () => { if (!multi) o.querySelectorAll('button').forEach(x=>x.classList.remove('on'));
        else if (b.dataset.v === 'none') o.querySelectorAll('button').forEach(x=>{ if (x !== b) x.classList.remove('on'); });
        else o.querySelector('[data-v=none]')?.classList.remove('on');
        b.classList.toggle('on', multi ? !b.classList.contains('on') : true); }; });
  });
  const labels = () => { const c = COUNTRIES[f.country.value]; el.querySelector('#postalL').textContent = c.postal; el.querySelector('#regionL').textContent = c.region; };
  f.country.onchange = labels; labels();
  const drinks = () => { el.querySelector('#qDrinks').style.display = el.querySelector('[data-name=addictions] [data-v=alcohol].on') ? '' : 'none'; };
  el.querySelectorAll('[data-name=addictions] button').forEach(b => b.addEventListener('click', drinks)); drinks();
  f.postal.oninput = () => { if (f.country.value === 'US') { const st = zipState(f.postal.value); if (st && !f.region.dataset.typed) f.region.value = st; } };
  f.region.oninput = () => f.region.dataset.typed = 1;
  // After Next or Back, bring the top of the new step into view (phones showed the bottom of it).
  const toTop = () => requestAnimationFrame(() => { const o = $('#onb'), hdr = $('header')?.offsetHeight || 0;
    if (o.classList.contains('on') && o.contains(el)) o.scrollTo({top: Math.max(0, el.getBoundingClientRect().top + o.scrollTop - (getComputedStyle($('header')).visibility === 'hidden' ? 0 : $('header').getBoundingClientRect().bottom) - 12), behavior:'smooth'});
    else smooth.to(el.getBoundingClientRect().top + scrollY - hdr - 16); });
  const show = (move) => { el.querySelectorAll('.qstep').forEach((s,i)=>s.classList.toggle('on', i===qStep)); if (move) toTop();
    el.querySelector('#qCount').textContent = Tf('q.count', 'Step {n} of {total}', {n: qStep+1, total: STEPS}); el.querySelector('#qBar').style.width = ((qStep+1)/STEPS*100)+'%';
    el.querySelector('#qBack').style.visibility = qStep ? 'visible' : 'hidden';
    el.querySelector('#qNext').firstChild.textContent = qStep === STEPS-1 ? (S.profile ? T('q.rebuild', 'Rebuild my plan') : T('q.build', 'Build my plan')) : T('q.next', 'Next'); el.querySelector('#qMsg').textContent=''; };
  qStep = 0; show();
  el.querySelector('#qBack').onclick = () => { qStep = Math.max(0,qStep-1); show(true); };
  f.onsubmit = e => { e.preventDefault();
    const data = readQuiz(f);
    if (qStep === 1 && !data.addictions.length) return el.querySelector('#qMsg').textContent = 'Pick at least one.';
    if (qStep === 1 && !data.start) return el.querySelector('#qMsg').textContent = 'Choose your Day 1.';
    if (qStep < STEPS-1) { qStep++; show(true); return; }
    const changedStart = S.profile && S.profile.start !== data.start, first = !S.profile;
    const back = Math.max(0, diff(data.start, today()));
    if (back > 0 && back >= planLen(data) - 6) data.length = (LENGTHS.map(x => +x[0]).find(v => v > back + 6) || 365) + '';
    S.profile = data; if (changedStart) S.log = {};
    let added = 0;
    if (back > 0 && (first || changedStart)) for (let i = 0; i < Math.min(back, planLen(data)); i++) if (!S.log[i]?.status) { S.log[i] = {...(S.log[i]||{}), status:'sober', auto:1}; added++; }
    if (added) setTimeout(() => toast(`You've been sober ${added} ${added === 1 ? 'day' : 'days'}. ${added} ${added === 1 ? 'chip' : 'chips'} added.`), 3400);
    if (first) S.meta.checkin = today();
    if (!S.user) S.guest = true;
    closeOnb(); save(); renderAll(); toast(S.user ? `Your ${planLen(data)}-day plan is ready` : (APPMODE ? T('toast.ready.app', 'Your plan is ready. Save it with a private account in the Me tab.') : T('toast.ready', 'Your plan is ready. Save it with a private account at the bottom of the page.')));
    const saveBtn = S.user ? '' : `<button class="link" data-save style="display:block;margin:10px auto 0">Save it with a private account</button>`;
    if (first && CFG.calculator) dialog(calcHtml(data) + `<button class="cta" data-x>See my steps<span class="orb">${IC.chev}</span></button>${saveBtn}`, c => {
      c.querySelector('[data-x]').onclick = () => { closeDlg(); go('s3'); };
      c.querySelector('[data-save]')?.addEventListener('click', () => { closeDlg(); go('s5'); }); });
    else go('s3');
  };
}
function readQuiz(f){
  const o = {};
  ['nick','country','postal','region','city','start','supportName'].forEach(k => o[k] = f[k].value.trim());
  o.otherApps = f.otherApps ? f.otherApps.value.trim() : (S.profile?.otherApps || '');
  o.spend = Math.max(0, Number(f.spend.value) || 0);
  f.querySelectorAll('.opts').forEach(g => { const on = [...g.querySelectorAll('.on')].map(b=>b.dataset.v); o[g.dataset.name] = g.hasAttribute('data-multi') ? on : on[0] || ''; });
  if (!f.querySelector('[data-name=apps]')) o.apps = S.profile?.apps || [];
  if (!o.addictions.includes('alcohol')) o.drinks = '';
  return o;
}
const ZIP = [[5,5,'New York'],[6,9,'Puerto Rico'],[10,27,'Massachusetts'],[28,29,'Rhode Island'],[30,38,'New Hampshire'],[39,49,'Maine'],[50,59,'Vermont'],[60,69,'Connecticut'],[70,89,'New Jersey'],[100,149,'New York'],[150,196,'Pennsylvania'],[197,199,'Delaware'],[200,205,'District of Columbia'],[206,219,'Maryland'],[220,246,'Virginia'],[247,268,'West Virginia'],[270,289,'North Carolina'],[290,299,'South Carolina'],[300,319,'Georgia'],[320,349,'Florida'],[350,369,'Alabama'],[370,385,'Tennessee'],[386,397,'Mississippi'],[398,399,'Georgia'],[400,427,'Kentucky'],[430,459,'Ohio'],[460,479,'Indiana'],[480,499,'Michigan'],[500,528,'Iowa'],[530,549,'Wisconsin'],[550,567,'Minnesota'],[570,577,'South Dakota'],[580,588,'North Dakota'],[590,599,'Montana'],[600,629,'Illinois'],[630,658,'Missouri'],[660,679,'Kansas'],[680,693,'Nebraska'],[700,714,'Louisiana'],[716,729,'Arkansas'],[730,749,'Oklahoma'],[750,799,'Texas'],[800,816,'Colorado'],[820,831,'Wyoming'],[832,838,'Idaho'],[840,847,'Utah'],[850,865,'Arizona'],[870,884,'New Mexico'],[885,885,'Texas'],[889,898,'Nevada'],[900,961,'California'],[967,968,'Hawaii'],[970,979,'Oregon'],[980,994,'Washington'],[995,999,'Alaska']];
const zipState = z => { if (!/^\d{5}/.test(z)) return ''; const n = +z.slice(0,3); return (ZIP.find(([a,b])=>n>=a&&n<=b)||[])[2] || ''; };

/* ============ plan generator ============ */
const has = (p,a) => p.addictions.includes(a);
const arr = v => Array.isArray(v) ? v : v ? [v] : [];
const risks = p => { const r = arr(p.riskTime); return r.length ? r.join(' and ') : 'evenings'; };
const C_ = p => COUNTRIES[p.country] || COUNTRIES.OTHER;
const locStr = p => [p.city, p.region, p.postal, p.country !== 'OTHER' ? C_(p).name : ''].filter(Boolean).join(', ');
const maps = (q,p) => 'https://www.google.com/maps/search/' + encodeURIComponent(q + (locStr(p) ? ' near ' + locStr(p) : ''));
const who = p => { const n = p.supportName, s = ['partner','sponsor','family','friend'].find(x => arr(p.support).includes(x)); return ({partner:n||'your partner',family:n||'your family',friend:n||'your friend',sponsor:n||'your sponsor or coach'})[s] || ''; };
function fellowships(p){
  const own = []; p.addictions.forEach(a => ADD[a].fel.forEach(x => { if (!own.find(y=>y.n===x.n)) own.push(x); }));
  if (p.style === 'secular' || !own.length) return SECULAR.slice();
  if (p.style === '12step') return own;
  const out = []; for (let i=0;i<Math.max(own.length,SECULAR.length);i++){ if (own[i]) out.push(own[i]); if (SECULAR[i] && i<2) out.push(SECULAR[i]); } return out;
}
function buildPlan(p){
  const C = C_(p), fel = fellowships(p), w = who(p), line = C.lines[0];
  const words = [...new Set(p.addictions.map(a=>ADD[a].w))].join(' or ');
  const L = planLen(p);
  const days = Array(L).fill(null);
  const set = (i,t,k='normal') => { if (i>=0 && i<L && !days[i]) days[i] = {t,k}; return !!days[i]; };
  // weekly reviews
  const R = w ? [`Weekly review with ${w}. Share your plan and any slips. You start the talk.`,`Weekly review with ${w}. Ask what they need from you, without arguing.`,`Weekly review with ${w}. What worked, what nearly didn't.`,`Weekly review with ${w}. Revisit boundaries and next month together.`]
              : ['Weekly review on your own: write what worked and what nearly didn\'t. Share it at a meeting.','Weekly review: ask someone from a meeting to hear how your week went.','Weekly review: what worked, what nearly didn\'t. Change one thing.','Weekly review: write down the people who helped this month and thank one.'];
  for (let d=6, k=0; d<L; d+=7, k++) set(d, R[k%4], 'review');
  set(L-1, L===30 ? 'Day 30. Write your next 60 days and book the appointments.' : `Day ${L}. Look back at how far you've come, then plan what's next and book the appointments.`, 'key');
  [30,60,90,180].filter(m=>m<L).forEach(m=>{ days[m-1] = null; set(m-1, `Day ${m} milestone: pick up a ${m}-day chip at a meeting and tell someone how far you've come.`, 'key'); });
  const heavy = p.years === '10p' || p.freq === 'daily' || p.attempts === 'many';
  set(L-2, p.treatment === 'now' ? 'Review with your counselor: what to keep, what to change for the next 60 days.' : 'Review with a therapist, coach or sponsor: do you need more support, such as intensive outpatient?');
  // essentials
  const E = [];
  if (p.age === 'u18') E.push('Tell a trusted adult or school counselor what\'s going on. You don\'t have to do this alone.');
  const risky = has(p,'alcohol') || has(p,'benzos') || has(p,'opioids');
  const medsList = p.addictions.map(a=>ADD[a].meds).filter(Boolean).join('; ');
  const callLine = line ? `${line.n}${line.p ? ' ' + line.p : ''}` : 'a local doctor or clinic';
  E.push(risky ? `Call a doctor or clinic today about stopping safely${medsList ? ` and ask about ${medsList}` : ''}. Or call ${callLine}.`
               : p.treatment === 'now' ? 'Tell your counselor today is Day 1 and go over this plan together.' : `Call ${callLine} and ask about counseling and outpatient treatment near you.`);
  E.push(p.addictions.slice(0,3).map(a=>ADD[a].clear).join(' '));
  E.push(fel[0] ? `Go to your first ${p.format==='online'?'online ':''}meeting: ${fel[0].n}. Arrive early and say you're new.` : 'Go to your first meeting. Arrive early and say you\'re new.');
  if (has(p,'opioids')) E.push('Get naloxone (Narcan) from a pharmacy and show someone where you keep it.');
  if (has(p,'sex')) E.push('Get tested for STIs, HIV and hepatitis. Plan the weekend hour by hour.');
  else if (has(p,'alcohol')) E.push('Book a check-up with blood work: liver, blood pressure, sleep.');
  else if (has(p,'nicotine')) E.push('Pick your quit aids today: patches, gum or a prescription, and use them as directed.');
  else if (has(p,'food')) E.push('Book a check-up and say you struggle with binge eating. Therapy such as CBT works well for it, and a doctor or dietitian can help you plan meals.');
  else E.push('Book a check-up: sleep, mood, appetite. Tell the doctor you\'re in recovery.');
  E.push(w ? `Tell ${w} your plan for the next 30 days and any slips. You start the talk.` : 'Tell one safe person your plan. If nobody comes to mind, ask for a phone number after a meeting.');
  if (has(p,'food')) E.push('Set meal times for the week: three meals and two snacks. No skipping and no strict diets. Going hungry is one of the biggest binge triggers.');
  if (has(p,'gambling') || p.spend || p.triggers.includes('money')) E.push('Make a cash and card plan: low ATM limit, bills paid first, no extra cash on you.');
  if (p.mental.some(m=>['depression','anxiety','trauma'].includes(m))) E.push(`Book a therapist or counselor and bring up ${p.mental.filter(m=>m!=='sleep'&&m!=='pain').join(' and ')}.`);
  if (heavy && p.treatment !== 'now') E.push('Ask about intensive outpatient treatment. Heavy or long-running use often needs more than meetings.');
  let ei = 0; for (let i=0;i<L && ei<E.length;i++) if (set(i,E[ei],'key')) ei++;
  // risky days
  const hol = [['12-24','Christmas Eve'],['12-25','Christmas'],['12-31',"New Year's Eve"],['01-01',"New Year's Day"],['02-14',"Valentine's Day"],['10-31','Halloween'],...(C.holidays||[])];
  const places = [...new Set(p.addictions.map(a=>ADD[a].place))].join(' or ');
  for (let i=0;i<L;i++){ const ds = addDays(p.start,i), md = ds.slice(5), h = hol.find(x=>x[0]===md);
    if (h) { days[i] = null; set(i, `High-risk day: ${h[1]}. ${has(p,'alcohol')?'Arrive with your own drink and your own ride':'Bring your own ride and your own plan'}, and set a time to leave.`, 'risk'); set(i-1, `Plan ${h[1]} now: where you'll be, who with, and how you'll leave.`, 'key'); } }
  if (p.triggers.includes('weekend') || p.freq === 'weekends' || p.triggers.includes('party')) for (let i=0;i<L;i++){ if (parse(addDays(p.start,i)).getDay() === 5) set(i, `High-risk night: no ${places}. Make a sober plan with a set bedtime.`, 'risk'); }
  if (p.triggers.includes('money')) for (let i=0;i<L;i++){ const dd = parse(addDays(p.start,i)).getDate(); if (dd===1||dd===15) set(i,'Payday: move money to bills or savings the same day.','risk'); }
  // pool
  const G = [
    `Write three lists for ${words}: what you'll stop, what's risky, what's healthy.`,
    'Write your chain: feeling, first step, use. Pick an exit at each link.',
    p.style === 'secular' ? 'Ask someone after a meeting for their phone number.' : 'Ask someone at a meeting for a phone number, or to be a temporary sponsor.',
    `Plan your riskiest hours (${risks(p)}) for the rest of the week, hour by hour.`,
    'Fill the boredom gap: book three activities of 30+ minutes this week.',
    'Set a sleep routine: same bedtime, phone charging outside the bedroom.',
    'Move for 30 minutes. A long walk counts.',
    'Write a letter to yourself for a bad night. Keep it pinned on your phone.',
    'Cook a real meal and eat it slowly. Hunger feeds cravings.',
    has(p,'sex') ? 'Ask the clinic when you should retest for STIs and HIV.' : 'Check in with your doctor or clinic: cravings, mood, sleep, medication.',
    `Call someone you drifted from because of ${words}.`,
    'Learn urge surfing: when a craving hits, rate it 1 to 10 every few minutes and watch it fall.',
    'Do one thing you used to enjoy sober.',
    has(p,'alcohol') ? 'Find a drink you like that isn\'t alcohol and keep it stocked.' : 'Clean one room. Order outside helps order inside.',
    'Write three things that went right today.',
    'Keep the meetings that helped and set a weekly schedule.',
    'Help someone today: set up chairs, give a ride, answer a newcomer.',
    'Write what you want the next year to look like.',
    p.mental.includes('sleep') ? 'Talk to your doctor about sleep without sedatives.' : 'Spend an hour outside, phone in your pocket.',
    has(p,'gambling') ? 'Hand control of your cards to someone you trust for the rest of the month.' : 'Count what you\'ve kept so far: money, mornings, memories.',
  ];
  const G2 = [
    'Plan something to look forward to next month.',
    'Revisit your three lists. What changed since day one?',
    'Offer your number to a newcomer at a meeting.',
    'Check your sleep, food and exercise this week. Fix one.',
    'Write your story on one page: before, what happened, now.',
    'Go back to a hobby or sport you dropped.',
    'List the people you want to rebuild trust with, and one small step for each.',
    'Plan your next big event at least a week ahead: who, where, how you leave.',
    'Take a day trip somewhere new, sober.',
    'Thank someone who helped you this month.',
    `Review your money: what you've kept since you stopped ${words}, and what it's for.`,
    'Try a new meeting or group this week.',
    'Check in with your doctor about medication, mood and sleep.',
    'Set one goal for work, school or family this month.',
    'Notice any "I\'ve got this now" thinking. Keep the routines that got you here.',
  ];
  let gi = 0, g2 = 0; for (let i=0;i<L;i++) if (!days[i]) set(i, i < 30 ? G[gi++ % G.length] : (g2 % 3 === 2 ? G[(gi++) % G.length] : G2[(g2++) % G2.length]) );
  // support column
  const fmt = p.format === 'online' ? 'Online meeting' : 'Meeting';
  return days.map((d,i) => {
    const f = fel[i % Math.max(fel.length,1)];
    let sup;
    if (d.k === 'risk') sup = {t:`${fmt} before the risky hours, plus one call.`, f};
    else if (d.k === 'review') sup = {t: w ? `Then a meeting: ${f?.n||'any group'}.` : `Share it at a meeting: ${f?.n||'any group'}.`, f};
    else sup = {t:[`${fmt}: ${f?.n||'any group'}.`,`${fmt} plus one call: ${f?.n||'any group'}.`,`Any meeting today. ${f?.s||''}`][i%3], f};
    const u = f ? (p.format !== 'online' && locStr(p) ? maps(f.n+' meeting',p) : f.u) : '';
    return {date:addDays(p.start,i), step:d.t, kind:d.k, sup:sup.t, url:u};
  });
}
function safetyRows(p){
  const C = C_(p), w = who(p), r = [];
  r.push(['Chest pain, seizure, confusion, hallucinations, overdose', `Call ${C.emergency}`, 'red']);
  r.push(['Thoughts of suicide or not wanting to be here', `${C.crisis.n}${C.crisis.p?': '+C.crisis.p:''}${C.crisis.d?' ('+C.crisis.d.toLowerCase()+')':''}`, 'red']);
  if (has(p,'alcohol') || has(p,'benzos')) r.push(['Shakes, sweats, racing heart or seeing things after stopping','Get medical care the same day','red']);
  if (has(p,'benzos')) r.push(['Thinking of stopping benzos or sleeping pills','Taper only with a doctor. Never stop suddenly.','red']);
  if (has(p,'opioids')) r.push(['Someone won\'t wake up or is barely breathing',`Give naloxone, call ${C.emergency}, stay with them`,'red']);
  if (has(p,'sex')) { r.push(['Possible HIV exposure in the last 72 hours','Ask a clinic or ER for PEP right away','yellow']); if (arr(p.support).includes('partner')) r.push(['Until you both have results','Use condoms, and be honest about the risk','yellow']); }
  if (p.age === 'u18') r.push(['You\'re under 18','Talk to a trusted adult or school counselor. Youth helplines can help too.','yellow']);
  r.push(['Every morning',`Name your riskiest hours (${risks(p)}) and who you'll call`,'green']);
  r.push(['Every craving','Wait 20 minutes, eat, move, call','green']);
  r.push(['Every night','Mark today\'s chip. After a slip, tell someone and carry on','green']);
  const fams = [...new Map(p.addictions.map(a=>ADD[a].fam).filter(Boolean).map(f=>[f.n,f])).values()];
  if (arr(p.support).some(x => x==='partner' || x==='family')) r.push([`For ${w}: their own support`, fams.length ? fams.map(f=>f.n).join(', ') + ', their own counselor' + (has(p,'sex')?' and their own STI test':'') : 'Their own counselor and support group','green']);
  return r;
}
function numberRows(p){
  const C = C_(p), r = [];
  r.push({n:'Emergency',p:C.emergency,use:'Chest pain, seizure, overdose',c:'red'});
  r.push({n:C.crisis.n,p:C.crisis.p,u:C.crisis.u,use:C.crisis.d,c:'red'});
  C.lines.forEach(l=>r.push({n:l.n,p:l.p,u:l.u,use:l.d,c:'blue'}));
  if (has(p,'nicotine') && C.quit) r.push({n:C.quit.n,p:C.quit.p,use:C.quit.d,c:'blue'});
  if (has(p,'gambling') && C.gamble) r.push({n:C.gamble.n,p:C.gamble.p,use:C.gamble.d,c:'blue'});
  if (has(p,'food') && C.eat) r.push({n:C.eat.n,p:C.eat.p,u:C.eat.u,use:C.eat.d,c:'blue'});
  if (C === COUNTRIES.OTHER) r.push({n:'Find A Helpline',u:'https://findahelpline.com',use:'Free helplines by country',c:'blue'});
  fellowships(p).forEach(f=>r.push({n:f.n,u:f.u,use:'Meetings, in person and online',c:'purple'}));
  const fams = [...new Map(p.addictions.map(a=>ADD[a].fam).filter(Boolean).map(f=>[f.n,f])).values()];
  if (arr(p.support).some(x => x==='partner' || x==='family')) fams.forEach(f=>r.push({n:f.n+` (for ${who(p)})`,u:f.u,use:'Their own support',c:'green'}));
  if (locStr(p)) {
    r.push({n:'Addiction treatment near you',u:maps('addiction treatment center',p),use:'Search near '+locStr(p),c:'orange'});
    if (has(p,'sex')) r.push({n:'STI and HIV testing near you',u:maps('STI testing clinic',p),use:'Tests and PEP',c:'orange'});
    if (has(p,'opioids')) r.push({n:'Pharmacies near you',u:maps('pharmacy naloxone',p),use:'Naloxone (Narcan)',c:'orange'});
  }
  return r;
}
function relapseRows(p){
  const r = [
    ['RIGHT NOW: a craving hits','1. Set a 20 minute timer. 2. Leave the place or close the screen. 3. Call someone. 4. Eat and drink water. 5. Walk until the timer ends.','"This is an urge. It will pass. I don\'t have to act on it."','orange'],
    ['The urge won\'t quit','Surf it: notice where you feel it, breathe slowly, rate it 1 to 10 every few minutes and watch it change.','"It\'s a 7. I can ride a 7."','blue'],
    ['"Just one" thinking',`Play the tape forward: the first one, then the next, then the lie, then the next morning. Say all of it out loud.`,'"One doesn\'t end at one for me."','purple'],
    ['Before any craving','Make a phone note with 3 reasons to stay sober and 3 people to call. Pin it to your home screen.','My reasons: ____','blue'],
    ['Every morning (5 min)','Check today for risky times, places, people and money. Decide now what you\'ll do instead.',`"If it's ${(arr(p.riskTime)[0]||'evenings').replace(/s$/,'')} and I'm alone, then I call ____."`,'blue'],
  ];
  p.addictions.forEach(a => { const x = ADD[a].rp; if (x) r.push([x[0],x[1],x[2],'purple']); });
  p.triggers.forEach(t => { const x = TRIG[t]; if (x) r.push([x[1],x[2],x[3],'purple']); });
  r.push(['If you slip',`Stop now. Don't use alone${has(p,'opioids')?', and keep naloxone nearby':''}. Tell someone today. Get to a meeting within 24 hours.${has(p,'sex')?' If sex was involved, ask about PEP and testing.':''}`,'"I slipped. I need help getting back on."','yellow']);
  r.push(['After a craving or slip','Write what came before: place, time, feeling, thought. Change one thing for next time.','Trigger: ____  Next time: ____','yellow']);
  return r;
}

/* ============ stats ============ */
function stats(){
  const p = S.profile; const cur = p ? (COUNTRIES[p.country]||COUNTRIES.OTHER).cur : '$';
  if (!p) return {chips:0,streak:0,longest:0,dayNo:0,len:30,money:cur+'0',earned:[]};
  const t = diff(p.start, today()); let chips = 0, streak = 0, longest = 0, run = 0; const earned = [];
  const L = planLen(p);
  for (let i=0;i<L;i++){ const s = S.log[i]?.status; if (s==='sober' && i<=t){ chips++; earned.push(i+1); run++; longest = Math.max(longest,run); } else run = 0; }
  for (let i=Math.min(t,L-1); i>=0; i--){ const s = S.log[i]?.status; if (s==='sober') streak++; else if (i===t && !s) continue; else break; }
  const m = Math.round(chips * (p.spend||0) / 7);
  return {chips,streak,longest,dayNo:t+1,len:L,money:cur+m.toLocaleString('en-US'),earned,moneyN:m,cur};
}

/* ============ plan render ============ */
let selDay = 0, ptab = 'safety', plan = [], page = 0;
function renderPlan(){
  const el = $('#planL');
  if (!S.profile) {
    $('#planTitle').innerHTML = Th('plan.title', 'Chaos, then form.');
    el.innerHTML = `<div class="days">${Array.from({length:30},(_,i)=>`<button class="dchip future" disabled><b>${i+1}</b><span>Day</span></button>`).join('')}</div>
      <p class="empty">Answer the questions in Your story and every one of these chips becomes a day of your plan.</p>`;
    $('#pbody').innerHTML = `<p class="empty">Your safety steps, local numbers and relapse plan show up here.</p>`;
    return;
  }
  const p = S.profile; plan = buildPlan(p); const L = plan.length;
  const t = diff(p.start, today());
  $('#planTitle').innerHTML = `${esc(p.nick ? p.nick + "'s" : 'Your')} ${L===365?'year':L+' days'},<br>one chip at a time.`;
  if (selDay == null || selDay > L-1) selDay = 0;
  if (renderPlan.first !== false) { selDay = Math.min(Math.max(t,0),L-1); renderPlan.first = false; }
  page = Math.floor(selDay/30); const pages = Math.ceil(L/30);
  el.innerHTML = `${pages>1?`<div class="pager native">${Array.from({length:pages},(_,k)=>`<button data-pg="${k}" class="${k===page?'on':''}">Days ${k*30+1}–${Math.min(L,k*30+30)}</button>`).join('')}</div>`:''}
    <div class="days">${plan.slice(page*30, page*30+30).map((d,j)=>{ const i = page*30+j, s = S.log[i]?.status;
      return `<button class="dchip k-${d.kind} ${s?'s-'+s:''} ${i>t?'future':''} ${i===t?'today':''} ${i===selDay?'sel':''}" data-i="${i}" aria-label="Day ${i+1}, ${fmtDate(d.date)}"><b>${i+1}</b><span>${fmtDate(d.date,{month:'short',day:'numeric'})}</span></button>`; }).join('')}</div>
    <div class="legend"><span><i style="border-color:#0e2ac5;background:#0e2ac5"></i>Sober, chip earned</span><span><i style="border-color:#eab308;background:#fde68a"></i>Slipped, told someone</span><span><i style="border-color:#f97316;background:#fdba74"></i>Slipped</span><span><i style="border-color:#ff8a3d"></i>High-risk day</span><span><i style="border-color:#8b5cf6"></i>Weekly review</span></div>
    <div class="day" id="dayCard"></div>`;
  el.querySelectorAll('.pager button').forEach(b => b.onclick = () => { selDay = +b.dataset.pg*30; renderPlan(); });
  el.querySelectorAll('.dchip').forEach(b => b.onclick = () => { selDay = +b.dataset.i; el.querySelectorAll('.dchip').forEach(x=>x.classList.toggle('sel',x===b)); renderDay(); });
  renderDay(); renderTab();
}
function renderDay(){
  const d = plan[selDay], i = selDay, L = S.log[i] || {}, t = diff(S.profile.start, today()), open = i <= t;
  const c = $('#dayCard');
  c.innerHTML = `<div class="dt">Day ${i+1} · ${esc(fmtDate(d.date,{weekday:'long',month:'long',day:'numeric'}))}${d.kind==='risk'?' · High-risk':d.kind==='review'?' · Review':''}</div>
    <h4>${esc(d.step)}</h4>
    <p class="sup">${esc(d.sup)} ${d.url?`<a href="${esc(d.url)}" target="_blank" rel="noopener">Find one${locStr(S.profile)&&S.profile.format!=='online'?' near you':''} ↗</a>`:''}</p>
    <label class="check"><input type="checkbox" id="dDone" ${L.done?'checked':''}> I did today's step</label>
    ${open ? `<div class="seg" id="dSeg">${[['sober','Sober today'],['told','Slipped, told someone'],['slip','Slipped']].map(([v,l])=>`<button data-s="${v}" class="${L.status===v?'on':''}">${l}</button>`).join('')}</div>`
           : `<p class="fine">This chip unlocks on ${esc(fmtDate(d.date,{month:'long',day:'numeric'}))}.</p>`}
    <label class="f" style="margin-top:8px"><span>Triggers and notes</span><textarea id="dNotes" maxlength="2000" class="native" translate="no" placeholder="${esc(NOTE_EX)}">${esc(L.notes||'')}</textarea></label>`;
  const upd = (k,v) => { S.log[i] = {...(S.log[i]||{}), [k]:v}; save(); };
  c.querySelector('#dDone').onchange = e => upd('done', e.target.checked);
  c.querySelector('#dNotes').oninput = e => upd('notes', e.target.value);
  c.querySelectorAll('#dSeg button').forEach(b => b.onclick = () => {
    const was = S.log[i]?.status, v = was === b.dataset.s ? '' : b.dataset.s;
    if (v === 'told' || v === 'slip') return startOver(i, v);
    upd('status', v); renderPlan(); renderChips(); renderAuth(); syncChips();
    if (v === 'sober' && was !== 'sober') earn(i+1);
  });
}
function startOver(i, v){
  const snap = JSON.stringify({profile:S.profile, log:S.log, history:S.history});
  const p = S.profile, slipDate = addDays(p.start, i), newStart = addDays(slipDate, 1);
  const log = {...S.log, [i]:{...(S.log[i]||{}), status:v}};
  S.history = [...(S.history||[]), {start:p.start, end:slipDate, chips:stats().chips, status:v, log}];
  const moved = {}; Object.entries(log).forEach(([k,val]) => { const ni = diff(newStart, addDays(p.start, +k)); if (ni >= 0) moved[ni] = val; });
  S.profile = {...p, start:newStart}; S.log = moved; renderPlan.first = undefined; save(); renderAll();
  dialog(`<h3>Starting over is part of it.</h3>
    <p>${v === 'told' ? 'You told someone, and that matters.' : 'Tell someone today. It makes the next try stronger.'} Your chips reset, and your plan restarts on ${esc(fmtDate(newStart,{weekday:'long',month:'long',day:'numeric'}))} as Day 1, with the dates and risky days worked out again.</p>
    <div class="row2"><button class="ghost dark" data-ok>Start over</button><button class="ghost" data-tips>Tips for next time</button><button class="ghost" data-undo>Undo, I tapped by mistake</button></div>`, c => {
    c.querySelector('[data-ok]').onclick = closeDlg;
    c.querySelector('[data-tips]').onclick = () => { closeDlg(); go('tips'); };
    c.querySelector('[data-undo]').onclick = () => { const o = JSON.parse(snap); Object.assign(S, o); renderPlan.first = undefined; save(); renderAll(); closeDlg(); };
  });
}
function renderTab(){
  $('#xlRow').hidden = !S.profile;
  if (ptab === 'apps' && !CFG.appBlocker) ptab = 'safety';
  $$('.ptabs button').forEach(b=>{ b.classList.toggle('on',b.dataset.t===ptab); if (b.dataset.t === 'apps') b.hidden = !CFG.appBlocker; });
  if (!S.profile) return;
  const p = S.profile, body = $('#pbody');
  if (ptab === 'safety') body.innerHTML = safetyRows(p).map(([a,b,c])=>`<div class="rowi"><b><i class="${c}"></i>${esc(a)}</b><div>${esc(b)}</div></div>`).join('');
  if (ptab === 'numbers') body.innerHTML = numberRows(p).map(x=>`<div class="rowi"><b><i class="${x.c}"></i>${esc(x.n)}</b><div>${x.p?`<span class="ph">${esc(x.p)}</span><br>`:''}${x.u?`<a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.u.replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,'').slice(0,60))}${x.u.length>70?'…':''}</a><br>`:''}${esc(x.use||'')}</div></div>`).join('');
  if (ptab === 'relapse') body.innerHTML = relapseRows(p).map(([a,b,c,col])=>`<div class="rowi"><b><i class="${col}"></i>${esc(a)}</b><div>${esc(b)}<q>${esc(c)}</q></div></div>`).join('');
  if (ptab === 'apps') renderApps(body, p);
}
$$('.ptabs button').forEach(b => b.onclick = () => { ptab = b.dataset.t; renderTab(); });

/* ============ chips section ============ */
function renderChips(){
  const st = stats(), next = [1,7,14,21,30,60,90,180,365].find(m=>m>st.chips) || 365;
  const c = S.profile ? calc(S.profile) : null, life = c?.life.find(l => /year|month/.test(l.v));
  const hrsBack = c ? Math.round(st.chips * c.hrs * c.perWeek / 7) : 0, short = v => esc(v).replace(' years',' <small>yrs</small>').replace(' months',' <small>mo</small>');
  $('#big').innerHTML = [[esc(st.chips),'Chips earned'],[esc(st.streak),'Day streak'],[S.profile?Math.min(Math.max(st.dayNo,0),st.len):0,'Day of '+st.len],[esc(st.money),'Money kept'],
    [hrsBack + ' <small>h</small>','Time back so far'],
    life ? [short(life.v), 'Est. extra life*'] : c?.hrs ? [c.daysYear + ' <small>days</small>','Est. time back a year*'] : ['—','Est. extra life*']]
    .map(([b,s])=>`<div class="glass"><b>${b}</b><span>${s}</span></div>`).join('');
  const tries = (S.history||[]).length;
  $('#case').innerHTML = (tries ? `<em style="width:100%">Try ${tries+1}. Best run so far: ${Math.max(st.chips, ...S.history.map(h=>h.chips||0))} ${Math.max(st.chips, ...S.history.map(h=>h.chips||0))===1?'day':'days'}.</em>` : '') + (st.earned.length ? st.earned.map((d,i)=>`<i style="animation-delay:${i*.05}s" title="Day ${d}">${d}</i>`).join('') : `<em>${S.profile ? `Your first chip is one sober day away. Next milestone: ${next} ${next===1?'day':'days'}.` : 'Your chips will collect here.'}</em>`);
  const r = $('#dataRow');
  if (!S.profile && !S.user) { r.innerHTML = ''; return; }
  const shareHtml = st.chips ? `<div class="share" style="width:100%;border:0">${shareRow()}</div>` : '';
  r.innerHTML = `${S.profile?`<button class="ghost" id="xlBtn2">Download plan (.xlsx)</button><button class="ghost" id="cpPlan">${IC.copy}Copy plan as text</button><button class="ghost" data-go="s2">${IC.edit}Edit answers</button>`:''}
    <button class="ghost" id="remind">${IC.bell}Daily reminder</button>${S.user?`<button class="ghost" id="cpBackup">${IC.copy}Copy backup code</button><button class="ghost" id="restore">Restore from code</button><button class="ghost" id="lock2">${IC.lock}Lock</button><button class="ghost warn" id="wipe">${IC.trash}Delete my data</button>`:''}${shareHtml}`;
  bindShare(r, () => st.chips);
  r.querySelector('#cpPlan')?.addEventListener('click', () => copyText(planText()));
  r.querySelector('#xlBtn2')?.addEventListener('click', downloadXlsx);
  r.querySelector('#cpBackup')?.addEventListener('click', () => { const raw = store.get(S.user); if (!raw) return toast('Nothing saved yet');
    if (!isGoogle()) return copyText('GRD1.' + btoa(JSON.stringify({id:S.user, rec:JSON.parse(raw)})));
    dialog(`<h3>Pick a password for this backup</h3><p>You sign in with Google, so the backup code needs its own password. You'll type it if you ever restore the code on another device.</p><label class="f"><span>Password</span><input id="bp" type="password" minlength="6"></label><p class="msg" id="bm"></p><div class="row2"><button class="ghost dark" data-y>Copy backup code</button><button class="ghost" data-n>Cancel</button></div>`, c => {
      c.querySelector('[data-n]').onclick = closeDlg;
      c.querySelector('[data-y]').onclick = async () => { const pw = c.querySelector('#bp').value; if (pw.length < 6) return c.querySelector('#bm').textContent = 'Use at least 6 characters.';
        const salt = crypto.getRandomValues(new Uint8Array(16)), key = await derive(pw, salt), iv = crypto.getRandomValues(new Uint8Array(12));
        const ct = await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, enc.encode(JSON.stringify({profile:S.profile, log:S.log, history:S.history, meta:S.meta, theme:S.theme})));
        closeDlg(); copyText('GRD1.' + btoa(JSON.stringify({id:S.user, rec:{v:1, salt:b64(salt), iv:b64(iv), ct:b64(ct)}}))); }; }); });
  r.querySelector('#restore')?.addEventListener('click', restoreDlg);
  r.querySelector('#remind')?.addEventListener('click', reminderDlg);
  r.querySelector('#lock2')?.addEventListener('click', lock);
  r.querySelector('#wipe')?.addEventListener('click', () => dialog(`<h3>Delete everything?</h3><p>This erases your account, answers, notes and chips from this browser. It can't be undone.</p><div class="row2"><button class="ghost warn" data-y>${IC.trash}Delete</button><button class="ghost" data-n>Keep it</button></div>`, c => {
    c.querySelector('[data-y]').onclick = () => { store.del(S.user); idb.del('g:' + S.user).catch(() => {}); closeDlg(); lock(); toast('Deleted'); }; c.querySelector('[data-n]').onclick = closeDlg; }));
}
function planText(){
  const p = S.profile; return `My ${plan.length}-day plan${p.nick?' ('+p.nick+')':''}\n\n` + plan.map((d,i)=>`Day ${i+1}, ${fmtDate(d.date)}: ${d.step}\n   Support: ${d.sup}${d.url?' '+d.url:''}`).join('\n') +
    `\n\nSafety\n` + safetyRows(p).map(r=>`- ${r[0]}: ${r[1]}`).join('\n') + `\n\nNumbers\n` + numberRows(p).map(x=>`- ${x.n}${x.p?': '+x.p:''}${x.u?' '+x.u:''}`).join('\n');
}
function reminderDlg(kind){
  kind = kind === 'partner' ? 'partner' : 'self';
  const site = NATIVE ? SITE + '/' : location.protocol.startsWith('http') ? location.origin + '/' : '';
  dialog(`<h3>${kind === 'partner' ? 'Your daily nudge' : 'Daily reminder'}</h3>
    <p>${kind === 'partner' ? 'A short reminder each day to check in on your person.' : 'Pick a time. The reminder only says "Daily check-in", so nobody glancing at your phone learns more.'}</p>
    <div class="two"><label class="f"><span>Time</span><input id="rmT" type="time" value="20:00"></label><label class="f"><span>Reminder title</span><input id="rmN" value="Daily check-in" maxlength="40"></label></div>
    <div class="row2"><a class="ghost dark" id="rmG" target="_blank" rel="noopener">Google Calendar</a><button class="ghost" id="rmI">Apple or Outlook (.ics)</button></div>
    <p class="fine">Calendar reminders stay on your phone. Nothing is sent to us.</p>
    <div class="share"><span>Get a text, an email, or both (optional)</span>
      <label class="f"><span>Mobile number</span><input id="rmP" type="tel" autocomplete="tel" placeholder="512 555 0123"></label>
      <button class="ghost dark" id="rmPS">Text me once a day</button>
      <div id="rmCodeBox" hidden style="margin-top:10px"><label class="f"><span>The 6-digit code we just texted you</span><input id="rmCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></label><button class="ghost dark" id="rmPV">Confirm</button></div>
      <p class="msg" id="rmPM"></p>
      <label class="f" style="margin-top:14px"><span>Email address</span><input id="rmE" type="email" autocomplete="email" placeholder="you@example.com"></label>
      <button class="ghost dark" id="rmS">Email me once a day</button>
      <p class="msg" id="rmM"></p>
      <p class="fine">Your number or email is stored on our server only to send these reminders. Your plan never leaves this browser. Texts just say "Daily check-in" and a link: reply STOP to stop them. Message and data rates may apply. Every email has an unsubscribe link.</p></div>
    <button class="link" data-x>Close</button>`, c => {
    const t = () => c.querySelector('#rmT').value || '20:00', n = () => c.querySelector('#rmN').value.trim() || 'Daily check-in';
    const stamp = () => { const [h,m] = t().split(':'); const d = new Date(); d.setHours(+h,+m,0,0); if (d < new Date()) d.setDate(d.getDate()+1); return d; };
    const f = d => `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    const gl = () => { const d = stamp(), e = new Date(d.getTime() + 10*60000);
      c.querySelector('#rmG').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(n()) + '&dates=' + f(d) + '/' + f(e) + '&recur=' + encodeURIComponent('RRULE:FREQ=DAILY') + '&details=' + encodeURIComponent(site ? 'Open: ' + site : 'Mark today\'s chip.'); };
    gl(); c.querySelector('#rmT').oninput = gl; c.querySelector('#rmN').oninput = gl;
    c.querySelector('#rmI').onclick = () => { const d = stamp(), e = new Date(d.getTime() + 10*60000), tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Day Won//Reminder//EN','BEGIN:VEVENT','UID:' + Date.now() + '@daywon','DTSTAMP:' + new Date().toISOString().replace(/[-:]/g,'').slice(0,15) + 'Z',
        `DTSTART;TZID=${tz}:${f(d)}`,`DTEND;TZID=${tz}:${f(e)}`,'RRULE:FREQ=DAILY','SUMMARY:' + n(), site ? 'URL:' + site : '', 'DESCRIPTION:' + (site ? 'Open ' + site : "Mark today's chip."),
        'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:' + n(),'TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR'].filter(Boolean).join('\r\n');
      try { const u = URL.createObjectURL(new Blob([ics],{type:'text/calendar'})); const a = document.createElement('a'); a.href = u; a.download = 'daily-check-in.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),5000); toast('Open the file to add it to your calendar'); } catch { toast("This browser blocked the file. Use Google Calendar instead."); } };
    c.querySelector('#rmS').onclick = async () => { const m = c.querySelector('#rmM'), em = c.querySelector('#rmE').value.trim(); m.className = 'msg';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return m.textContent = 'Enter a valid email address.';
      m.className = 'msg ok'; m.textContent = 'Sending…';
      try { const r = await fetch(API + '/api/subscribe', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email:em, kind})}); const j = await r.json().catch(()=>({}));
        if (!r.ok) throw new Error(j.error || 'Email reminders are not set up on this site yet.');
        m.textContent = 'Check your inbox and tap the confirmation link to start your reminders.';
      } catch (e) { m.className = 'msg'; m.textContent = e.message && !/fetch|Load failed|NetworkError/i.test(e.message) ? e.message : 'Email reminders are not set up on this site yet.'; } };
    const pm = c.querySelector('#rmPM'), phone = () => c.querySelector('#rmP').value.trim();
    const call = async body => { const r = await fetch(API + '/api/sms', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)}); const j = await r.json().catch(()=>({})); if (!r.ok) throw new Error(j.error || 'Text reminders are not set up on this site yet.'); return j; };
    const fail = e => { pm.className = 'msg'; pm.textContent = e.message && !/fetch|Load failed|NetworkError|JSON/i.test(e.message) ? e.message : 'Text reminders are not set up on this site yet.'; };
    c.querySelector('#rmPS').onclick = async () => { if (phone().replace(/\D/g,'').length < 8) { pm.className = 'msg'; return pm.textContent = 'Enter your mobile number.'; }
      pm.className = 'msg ok'; pm.textContent = 'Sending a code…';
      try { await call({op:'start', phone:phone(), kind}); c.querySelector('#rmCodeBox').hidden = false; pm.textContent = 'We texted you a code. Type it in to start.'; c.querySelector('#rmCode').focus(); } catch (e) { fail(e); } };
    c.querySelector('#rmPV').onclick = async () => { pm.className = 'msg ok'; pm.textContent = 'Checking…';
      try { await call({op:'verify', phone:phone(), code:c.querySelector('#rmCode').value}); c.querySelector('#rmCodeBox').hidden = true; pm.textContent = "You're set. One short text a day. Reply STOP any time."; } catch (e) { fail(e); } };
    c.querySelector('[data-x]').onclick = closeDlg;
  });
}
function restoreDlg(){
  dialog(`<h3>Restore from a backup code</h3><p>Paste the code you copied earlier. You'll need the password it was made with.</p><textarea id="rc" placeholder="GRD1…"></textarea><label class="f" style="margin-top:10px"><span>Password</span><input id="rp" type="password"></label><p class="msg" id="rm"></p><div class="row2"><button class="ghost dark" data-y>Restore</button><button class="ghost" data-n>Cancel</button></div>`, c => {
    c.querySelector('[data-n]').onclick = closeDlg;
    c.querySelector('[data-y]').onclick = async () => { const m = c.querySelector('#rm');
      try { const o = JSON.parse(atob(c.querySelector('#rc').value.trim().replace(/^GRD1\./,''))); const salt = unb64(o.rec.salt); const key = await derive(c.querySelector('#rp').value, salt);
        let data; try { data = await unseal(key,o.rec); } catch { throw new Error('Wrong password for this code.'); }
        store.set(o.id, JSON.stringify(o.rec)); Object.assign(S,{user:o.id,key,salt,profile:data.profile,log:data.log||{},history:data.history||[],meta:{...freshMeta(), ...(data.meta||{})},guest:false}); closeDlg(); renderAll(); toast('Restored');
      } catch (e) { m.textContent = e.message.startsWith('Wrong') ? e.message : "That code doesn't look right."; } };
  });
}

/* ============ earned chip modal ============ */
let bigViewer = null;
function earn(n){
  const f = factFor(n), st = stats();
  $('#cmTitle').textContent = `Day ${n} chip earned`;
  $('#cmTag').textContent = f.k === 'stat' ? 'Real statistic' : 'Did you know';
  $('#cmFact').textContent = (n===1 ? 'Congratulations. ' : '') + f.t;
  $('#cmSrc').textContent = 'Source: ' + f.s;
  $('#cmMoney').textContent = S.profile?.spend ? `You've kept about ${st.money} so far.` : '';
  $('#cmShare').innerHTML = shareRow(); bindShare($('#cmShare'), () => n);
  $('#chipModal').classList.add('on');
  try { if (!bigViewer) bigViewer = chipViewer($('#bigChip')); bigViewer.set(String(n), n===1?'DAY':'DAYS', theme().b); bigViewer.run(true); } catch {}
}
const closeModal = () => { $('#chipModal').classList.remove('on'); bigViewer?.run(false); };
$('#cmClose').onclick = closeModal;
$('#chipModal').addEventListener('click', e => { if (e.target.id === 'chipModal') closeModal(); });

/* ============ share to stories ============ */
const PLATS = [['instagram','Instagram','https://www.instagram.com/'],['snapchat','Snapchat','https://www.snapchat.com/'],['tiktok','TikTok','https://www.tiktok.com/upload'],['facebook','Facebook','https://www.facebook.com/'],['more','More…','']];
const canReel = () => CFG.reels && typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream;
const shareRow = () => `<span>Share a story (photo)</span><div class="row2">${PLATS.map(([k,l])=>`<button type="button" data-share="${k}">${l}</button>`).join('')}</div>` +
  (canReel() ? `<span style="margin-top:14px">Post a reel (video: your chip flips)</span><div class="row2">${PLATS.map(([k,l])=>`<button type="button" data-reel="${k}">${l}</button>`).join('')}</div>` : '');
const bindShare = (root, getN) => { root.querySelectorAll('[data-share]').forEach(b => b.onclick = () => shareStory(getN(), b.dataset.share));
  root.querySelectorAll('[data-reel]').forEach(b => b.onclick = () => shareReel(getN(), b.dataset.reel)); };
const shareLine = n => n === 1 ? T('share.first', 'The first one is won.') : T('share.more', 'Another day won.');
const shareText = n => Tf('share.text', '{day} {line}', {day: Tf('share.day', 'Day {n}.', {n}), line: shareLine(n)});
function storyImage(n){
  const P = getDynamicColors(theme().b), hx = c => '#' + c.getHexString();
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const g = c.getContext('2d');
  const bg = g.createRadialGradient(540,860,80,540,860,1300); bg.addColorStop(0,'#ffffff'); bg.addColorStop(.45,hx(P.pastel)); bg.addColorStop(1,hx(P.light)); g.fillStyle = bg; g.fillRect(0,0,1080,1920);
  const cx = 540, cy = 800, R0 = 330;
  g.save(); g.shadowColor = 'rgba(10,20,80,.35)'; g.shadowBlur = 80; g.shadowOffsetY = 40;
  const cg = g.createRadialGradient(cx-90,cy-120,40,cx,cy,R0); cg.addColorStop(0,hx(P.light)); cg.addColorStop(.6,hx(P.medium)); cg.addColorStop(1,hx(P.deep));
  g.fillStyle = cg; g.beginPath(); g.arc(cx,cy,R0,0,7); g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 22; g.beginPath(); g.arc(cx,cy,R0-24,0,7); g.stroke();
  g.lineWidth = 4; [R0-70,R0-150].forEach(r=>{ g.beginPath(); g.arc(cx,cy,r,0,7); g.stroke(); });
  g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '700 30px Raleway, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const txt = (T('share.tagline', 'ONE DAY AT A TIME') + '  •  ').repeat(2); for (let i=0;i<txt.length;i++){ const a = i/txt.length*Math.PI*2 - Math.PI/2; g.save(); g.translate(cx+Math.cos(a)*(R0-110), cy+Math.sin(a)*(R0-110)); g.rotate(a+Math.PI/2); g.fillText(txt[i],0,0); g.restore(); }
  g.fillStyle = '#fff'; g.font = `700 ${String(n).length>2?150:190}px Raleway, sans-serif`; g.fillText(String(n), cx, cy-14);
  g.font = '700 44px "JetBrains Mono", monospace'; g.fillText(n===1?'DAY':'DAYS', cx, cy+110);
  g.fillStyle = '#0a0a0a'; g.font = '500 150px Raleway, sans-serif'; g.fillText(Tf('share.day', 'Day {n}.', {n}), cx, 1330);
  g.font = '500 76px Raleway, sans-serif'; g.fillStyle = '#262626'; g.fillText(shareLine(n), cx, 1450);
  g.font = '500 34px "JetBrains Mono", monospace'; g.fillStyle = '#525252'; g.fillText(T('share.tagline', 'ONE DAY AT A TIME'), cx, 1540);
  g.font = '900 52px "Space Grotesk", sans-serif'; g.fillStyle = '#0a0a0a'; g.fillText('DAY WON', cx, 1760);
  if (NET) { g.font = '500 30px "JetBrains Mono", monospace'; g.fillStyle = '#737373'; g.fillText(NATIVE ? 'daywon.space' : location.host, cx, 1820); }
  return new Promise(r => c.toBlob(r, 'image/png'));
}
async function shareStory(n, plat){
  if (!n) return;
  const blob = await storyImage(n); const file = new File([blob], `day-won-${n}.png`, {type:'image/png'});
  const name = (PLATS.find(x=>x[0]===plat)||[])[1] || 'your app';
  const text = shareText(n);
  if (navigator.canShare?.({files:[file]})) {
    try { await navigator.share({files:[file], text}); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try { const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u), 5000); } catch {}
  const link = (PLATS.find(x=>x[0]===plat)||[])[2];
  toast(plat === 'more' ? 'Story image saved. Post it anywhere.' : `Story image saved. In ${name}, add it to your story from your camera roll.`);
  if (link) { const a = document.createElement('a'); a.href = link; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
}

/* ============ brand (logo coin colors, set in /admin.html) ============ */
function applyBrand(){
  const b = {...BRAND0, ...(CFG.brand||{})}, r = document.documentElement.style;
  r.setProperty('--orb', `radial-gradient(circle at 50% 30%,${b.c1} 0%,${b.c2} 55%,${b.c3} 100%)`); r.setProperty('--coin-ink', b.ink);
  $$('.mark .o b').forEach(x => x.textContent = b.text);
  if (CFG.iconV) $$('link[data-icon]').forEach(l => l.href = l.getAttribute('href').replace(/&v=\d+$/, '') + '&v=' + CFG.iconV);
}

/* ============ first-screen help: 988 and a real person ============ */
const telOf = s => 'tel:' + String(s).replace(/[^\d+]/g, '');
function renderSos(){
  const p = S.profile, C = p ? C_(p) : COUNTRIES.US, us = !p || p.country === 'US', person = C.lines?.find(l => l.p);
  const html = `<b>Need someone right now?</b>` + (us
    ? `<a class="hot" href="tel:988">${IC.phone}Call 988</a><a href="sms:988">Text 988</a><a href="https://988lifeline.org/chat/" target="_blank" rel="noopener">Chat</a><a href="tel:18006624357">${IC.phone}Talk to a person</a>
       <small>988 Lifeline and SAMHSA's free helpline (1-800-662-4357) answer 24/7. A real person picks up. Outside the US? <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a></small>`
    : `${/\d/.test(C.crisis.p||'') ? `<a class="hot" href="${telOf(C.crisis.p)}">${IC.phone}Call ${esc(C.crisis.p)}</a>` : ''}${person ? `<a href="${telOf(person.p)}">${IC.phone}Talk to a person</a>` : ''}<a href="https://findahelpline.com" target="_blank" rel="noopener">Find a helpline</a>
       <small>${esc(C.crisis.n)}${person ? ` and ${esc(person.n)} (${esc(person.p)})` : ''}. Emergency: ${esc(C.emergency)}.</small>`);
  $$('.sosBox').forEach(b => b.innerHTML = html);
}

/* ============ questions first: the start screen ============ */
const onbOpen = () => $('#onb').classList.contains('on');
function hasAccountHere(){ try { return Object.keys(localStorage).some(k => k.startsWith('grounded.') && k !== 'grounded.theme'); } catch { return false; } }
function openOnb(){
  if (S.user || S.profile) return;
  $('#onbSlot').appendChild($('#quiz')); $('#quiz').classList.add('on');
  const back = hasAccountHere(); $('#onbH').innerHTML = back ? Th('onb.title.back', 'Welcome back.\nStart here.') : Th('onb.title', 'Get your steps\nright now.');
  $('#onbSign').textContent = back ? T('onb.signin.back', 'Sign in to my saved plan') : T('onb.signin', 'I already have an account');
  const js = joined(); $('#onbJoined').innerHTML = js.map((j,i) => `<button class="link" type="button" data-j="${i}">Open ${esc(j.name)}'s journey</button>`).join('');
  $$('#onbJoined [data-j]').forEach(b => b.onclick = () => { const j = js[+b.dataset.j]; closeOnb(); openPartner(j.id, j.key); });
  document.documentElement.classList.add('locked'); $('#onb').classList.add('on'); $('#onb').scrollTop = 0; calmCheck();
}
function closeOnb(){
  if (!onbOpen()) return;
  $('#s2 .c7').appendChild($('#quiz'));
  $('#onb').classList.remove('on'); document.documentElement.classList.remove('locked'); calmCheck(); smooth.sync();
}
$('#onbSkip').onclick = () => { closeOnb(); go('help'); };
$('#onbStart').onclick = () => { const q = $('#quiz'), o = $('#onb'); o.scrollTo({top: Math.max(0, q.getBoundingClientRect().top + o.scrollTop - (innerWidth < 768 ? 120 : 110)), behavior:'smooth'}); setTimeout(() => q.querySelector('input[name=nick]')?.focus({preventScroll:true}), 650); };
$('#onbLang').onclick = () => langDlg();
$('#onbSign').onclick = () => { closeOnb(); authMode = 'signin'; renderAuth(); go('s5'); setTimeout(() => $('#authForm input[name=u]')?.focus({preventScroll:true}), 900); };

/* ============ "what you get back" calculator ============ */
const LIFE_SRC = {
  alcohol:'Wood et al., The Lancet, 2018: 599,912 current drinkers in 19 countries',
  nicotine:'Jha et al., New England Journal of Medicine, 2013: 216,917 US adults',
  opioids:'Sordo et al., BMJ, 2017: review of 19 studies, 122,885 people',
};
function calc(p){
  const cur = C_(p).cur, wk = +p.spend || 0, hrs = {'1':1,'2':2.5,'5':5,'8':8}[p.hours] || 2.5;
  const perWeek = {daily:7, most:5, weekends:2, binges:1.5}[p.freq] || 5;
  const o = {cur, wk, year:Math.round(wk*52), five:Math.round(wk*52*5), hrs, perWeek, daysYear:Math.round(hrs*perWeek*52/24), life:[]};
  if (has(p,'alcohol')) {
    const m = {'7':['~6 months','about 7 to 14 drinks (100 to 200 g of alcohol)'], '15':['1–2 years','about 15 to 25 drinks (200 to 350 g)'], '25':['4–5 years','over 25 drinks (more than 350 g)']}[p.drinks];
    o.life.push(m ? {k:'Alcohol', v:m[0], d:`Estimated years of life back. At age 40, people drinking ${m[1]} a week had about this much shorter life expectancy than people drinking under 7.`, s:'alcohol'}
      : {k:'Alcohol', v:p.drinks==='lt7'?'Lowest risk':'?', d:p.drinks==='lt7' ? 'Under 7 drinks a week was the lowest-risk group in the study, so there is no years figure for you.' : 'Answer "Drinks in a typical week" in Your story to see an estimate.', s:'alcohol'});
  }
  if (has(p,'nicotine')) {
    const v = {u18:'~10 years', '18':'~10 years', '26':'9–10 years', '41':'4–9 years', '60':'~4 years'}[p.age] || '4–10 years';
    o.life.push({k:'Smoking', v, d:'Estimated years of life back for people who quit cigarettes, by the age they quit: about 10 years before 35, 9 years at 35 to 44, 6 at 45 to 54 and 4 at 55 to 64.', s:'nicotine'});
  }
  if (has(p,'opioids')) o.life.push({k:'Opioids', v:'⅓ to ½ the risk', d:'There is no reliable years figure. Staying in methadone or buprenorphine treatment cut the risk of dying to between a third and a half of the risk out of treatment.', s:'opioids'});
  return o;
}
function calcHtml(p){
  const c = calc(p), f = v => c.cur + v.toLocaleString('en-US'), srcs = [...new Set(c.life.map(l => l.s))].map(k => LIFE_SRC[k]);
  return `<div class="k">If you start today · Estimated</div><h3>What you get back</h3>
    <div class="cg">
      <div><b>${c.year ? f(c.year) : '—'}</b><span>Money a year</span><small>${c.year ? `${f(c.five)} over 5 years. From the ${f(c.wk)} a week you told us, × 52.` : 'Add what it cost you a week in Your story to see this.'}</small></div>
      <div><b>${c.hrs ? c.daysYear + ' days' : '—'}</b><span>Time a year</span><small>${c.hrs ? `About ${c.hrs} hours a day, ${c.perWeek} days a week, added up into whole days.` : 'Answer the hours question in Your story to see this.'}</small></div>
      ${c.life.map(l => `<div><b>${esc(l.v)}</b><span>${esc(l.k)} · life</span><small>${esc(l.d)}</small></div>`).join('')}
    </div>
    <p class="csrc">${srcs.length ? 'Sources: ' + srcs.map(esc).join('; ') + '. ' : ''}${c.life.length ? 'Life figures are averages from large studies, not a promise for any one person.' : "For what you picked, there's no reliable years-of-life figure, so we don't show one."} Money and time are simple math from your answers.</p>`;
}
function renderCalc(){
  const el = $('#calc'), on = !!(S.profile && CFG.calculator); el.hidden = !on;
  el.innerHTML = on ? calcHtml(S.profile) : '';
}

/* ============ app blocking guide ============ */
const APPS = [
  {k:'cashapp',n:'Cash App',c:'pay'},{k:'venmo',n:'Venmo',c:'pay'},{k:'paypal',n:'PayPal',c:'pay'},{k:'crypto',n:'Crypto apps',c:'crypto'},
  {k:'kalshi',n:'Kalshi',c:'market',w:'kalshi.com'},{k:'polymarket',n:'Polymarket',c:'market',w:'polymarket.com'},
  {k:'draftkings',n:'DraftKings',c:'book',w:'draftkings.com'},{k:'fanduel',n:'FanDuel',c:'book',w:'fanduel.com'},{k:'prizepicks',n:'PrizePicks',c:'book',w:'prizepicks.com'},{k:'betmgm',n:'BetMGM',c:'book',w:'betmgm.com'},{k:'casino',n:'Casino or sweepstakes apps',c:'book'},
  {k:'youtube',n:'YouTube',c:'feed',w:'youtube.com'},{k:'tiktok',n:'TikTok',c:'feed',w:'tiktok.com'},{k:'instagram',n:'Instagram',c:'feed',w:'instagram.com'},{k:'reddit',n:'Reddit',c:'feed',w:'reddit.com'},{k:'x',n:'X (Twitter)',c:'feed',w:'x.com'},
  {k:'snapchat',n:'Snapchat',c:'chat'},{k:'telegram',n:'Telegram',c:'chat'},{k:'discord',n:'Discord',c:'chat'},
  {k:'onlyfans',n:'OnlyFans',c:'adult',w:'onlyfans.com'},{k:'dating',n:'Dating apps',c:'dating'},
  {k:'games',n:'Games (Steam, Roblox…)',c:'game'},{k:'delivery',n:'Delivery apps',c:'delivery'},
];
const APP_TIP = {
  pay:'Payment apps have no gambling or spending block. Delete it, or let your supporter hold the login for a while. Lock any linked card in the app.',
  crypto:'Crypto is often a back door to betting. Move what you can out, then delete the app.',
  market:'A betting-style prediction market. Delete the app, block the website, then ask its support team to close your account or self-exclude you.',
  book:'Use self-exclusion in your account settings (it locks you out for months or years), then delete the app and block the website.',
  feed:'Set a 1-minute daily limit, or delete it for your first 30 days. Block the website too.',
  chat:'If you used it to buy or to meet up: block and delete those contacts first, then delete the app.',
  adult:'Delete the app and the account, then turn on the adult-website filter in the steps above.',
  dating:'Delete the accounts, not just the apps.',
  game:'Set a daily limit and remove saved payment cards from the store.',
  delivery:'Delete it, or remove saved cards so ordering takes effort.',
  other:'Delete it, or set a 1-minute daily limit with the steps above.',
};
let appDev = null;
function myApps(p){
  return [...(p.apps||[]).map(k => APPS.find(a => a.k === k)).filter(Boolean),
    ...String(p.otherApps||'').split(',').map(x => x.trim()).filter(Boolean).slice(0,12).map(n => ({k:'o:' + n.toLowerCase(), n, c:'other'}))];
}
function renderApps(body, p){
  const dev = appDev || (/Android/i.test(navigator.userAgent) ? 'android' : 'ios'), mine = myApps(p), blocked = S.meta.blocked || {};
  const sites = mine.filter(a => a.w).map(a => a.w);
  const gamb = has(p,'gambling') || mine.some(a => ['market','book','crypto'].includes(a.c)), adult = has(p,'sex') || mine.some(a => a.c === 'adult');
  const steps = dev === 'ios' ? [
    'Delete the apps you can: press and hold the icon, then Remove App, Delete App.',
    'For apps you need to keep: Settings, Screen Time, App Limits, Add Limit. Pick the apps, set 1 minute, and turn on Block at End of Limit.',
    'Stop reinstalls: Settings, Screen Time, Content & Privacy Restrictions, then App Store Purchases (iTunes & App Store Purchases on older iPhones). Set Installing Apps to Don\'t Allow.',
    `Block websites: in Content & Privacy Restrictions, open Web Content (inside App Store, Media, Web & Games on newer iPhones), choose Limit Adult Websites, then add sites under Never Allow${sites.length ? ': ' + sites.join(', ') : ''}.`,
    'Hand over the key: turn on Lock Screen Time Settings (or Use Screen Time Passcode) and let your supporter type a passcode you don\'t know.',
  ] : [
    'Delete the apps you can: press and hold the icon, then Uninstall.',
    'For apps you need to keep: Settings, Digital Wellbeing & parental controls, Dashboard. Tap the app, then App timer, and set 1 minute.',
    `Block websites${sites.length ? ' (' + sites.join(', ') + ')' : ''} with a blocker app such as BlockSite${gamb ? ', or BetBlocker for every gambling site at once' : ''}.`,
    adult ? 'Filter adult sites everywhere: Settings, Network & internet, Private DNS. Choose Private DNS provider hostname and type family.cloudflare-dns.com.' : 'Turn off notifications for apps you keep: Settings, Notifications, App notifications.',
    'Hand over the key: let your supporter set the PIN for any blocker app or Google Play parental controls.',
  ];
  const done = mine.filter(a => blocked[a.k]).length;
  body.innerHTML = `<div class="apps">
    ${NATIVE ? `<button class="cta" data-blk style="margin:0 0 14px">${Th('apps.native', 'Block apps on this phone')}<span class="orb">${IC.lock}</span></button><p class="honest">${Th('apps.native.more', 'Day Won can close the apps you pick. For extra strength, also do the steps below and let your supporter keep the passcode.')}</p>`
      : `<p class="honest">${Th('apps.web', 'A website can\'t switch apps off on your phone, so here\'s how to do it in about 5 minutes. It works best when your supporter keeps the passcode. The Day Won phone app can block them for you, including banking apps.')}</p>`}
    <div class="tabs"><button data-dev="ios" class="${dev==='ios'?'on':''}">iPhone</button><button data-dev="android" class="${dev==='android'?'on':''}">Android</button></div>
    <ol>${steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <h5><span>Your apps</span>${mine.length ? `<span>${done} of ${mine.length} blocked</span>` : ''}</h5>
    ${mine.length ? mine.map(a => `<label class="app ${blocked[a.k]?'done':''}"><input type="checkbox" data-app="${esc(a.k)}" ${blocked[a.k]?'checked':''}><div><b>${esc(a.n)}</b><span>${esc(APP_TIP[a.c])}</span></div></label>`).join('')
      : `<p class="fine">Pick the apps you use in Your story (last step) and they'll show up here to check off.</p><button class="ghost" data-go="s2" style="margin-top:8px">${IC.edit}Add my apps</button>`}
    ${gamb ? `<h5><span>Gambling, on every device</span></h5><ol>
      <li><a href="https://betblocker.org" target="_blank" rel="noopener">BetBlocker</a> (free) or <a href="https://gamban.com" target="_blank" rel="noopener">Gamban</a> (paid) block thousands of betting apps and sites at once.</li>
      <li>Many banks and card apps can block gambling payments. Search your bank's app for "gambling".</li></ol>` : ''}
  </div>`;
  body.querySelectorAll('[data-dev]').forEach(b => b.onclick = () => { appDev = b.dataset.dev; renderApps(body, p); });
  body.querySelector('[data-blk]')?.addEventListener('click', blockDlg);
  body.querySelectorAll('[data-app]').forEach(i => i.onchange = () => { S.meta.blocked = {...(S.meta.blocked||{}), [i.dataset.app]:i.checked}; if (!i.checked) delete S.meta.blocked[i.dataset.app]; save(); renderApps(body, p); if (i.checked) toast(`${mine.find(a=>a.k===i.dataset.app)?.n} blocked. One less door.`); });
}

/* ============ daily check-in when someone comes back ============ */
function recordVisit(){ const t = today(), v = S.meta.visits || []; if (!v.includes(t)) { S.meta.visits = [...v, t].slice(-400); save(); } }
function returnStreak(){ const v = new Set(S.meta.visits || []); let n = 0, d = today(); while (v.has(d)) { n++; d = addDays(d, -1); } return n; }
function showToday(){
  const p = S.profile; if (!p) return;
  S.meta.checkin = today(); save();
  const st = stats(), t = diff(p.start, today()), L = st.len, rs = returnStreak(), dayNo = Math.min(Math.max(t + 1, 1), L);
  const ask = (t - 1 >= 0 && t - 1 < L && !S.log[t-1]?.status) ? t - 1 : (t >= 0 && t < L && !S.log[t]?.status) ? t : null;
  const c = p.hours ? calc(p) : null, hoursBack = c ? Math.round(st.chips * c.hrs * c.perWeek / 7) : 0;
  const picks = [
    st.streak ? [st.streak, st.streak === 1 ? 'Day sober in a row' : 'Days sober in a row'] : null,
    rs > 1 ? [rs, 'Days in a row you came back'] : null,
    st.moneyN ? [st.money, 'Kept so far'] : null,
    hoursBack ? [hoursBack + ' h', 'Of your time back'] : null,
    st.chips ? [st.chips, st.chips === 1 ? 'Chip earned' : 'Chips earned'] : null,
  ].filter(Boolean);
  const pick = picks.length ? picks[dayNo % picks.length] : [dayNo, 'Day of ' + L];
  const f = factFor(dayNo);
  $('#tdy').innerHTML = `
    <div class="tc">${dayNo}</div>
    <div class="k">${esc(fmtDate(today(), {weekday:'long', month:'long', day:'numeric'}))}</div>
    <h2>Day ${dayNo}.</h2>
    <p class="sub">${rs > 1 ? `Welcome back${p.nick ? ', ' + esc(p.nick) : ''}. You've shown up ${rs} days in a row.` : `Welcome back${p.nick ? ', ' + esc(p.nick) : ''}. You're here, and that counts.`}</p>
    <div class="statc"><b>${esc(pick[0])}</b><span>${esc(pick[1])}</span><p>${esc(f.t)}<small>${f.k === 'stat' ? 'Real statistic' : 'Did you know'} · ${esc(f.s)}</small></p></div>
    <div class="breath"><i></i>One slow breath before you go on.</div>
    ${ask !== null ? `<p class="tq">${ask === t ? 'Sober so far today?' : 'Were you sober yesterday?'}</p>
      <div class="row2"><button class="ghost dark" data-y>Yes</button><button class="ghost" data-n>No, I slipped</button></div>
      <button class="link" data-x>Not now, open my plan</button>`
      : `<button class="cta" data-x>Open my plan<span class="orb">${IC.chev}</span></button>`}`;
  $('#today').classList.add('on'); calmCheck();
  const box = $('#tdy');
  box.querySelector('[data-x]').onclick = () => { closeToday(); go('s3'); };
  box.querySelector('[data-y]')?.addEventListener('click', () => { S.log[ask] = {...(S.log[ask]||{}), status:'sober'}; save(); closeToday(); selDay = ask; renderAll(); go('s3'); earn(ask + 1); });
  box.querySelector('[data-n]')?.addEventListener('click', () => { closeToday(); go('s3'); startOver(ask, 'slip'); });
}
function closeToday(quiet){ $('#today').classList.remove('on'); if (!quiet) calmCheck(); }

/* ============ reels: the chip flips, recorded as a video ============ */
function coinFace(n, back){
  const P = getDynamicColors(theme().b), hx = c => '#' + c.getHexString(), R0 = 330, W = 720, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), cx = W/2, cy = W/2;
  const cg = g.createRadialGradient(cx-90,cy-120,40,cx,cy,R0); cg.addColorStop(0,hx(P.light)); cg.addColorStop(.6,hx(P.medium)); cg.addColorStop(1,hx(P.deep));
  g.fillStyle = cg; g.beginPath(); g.arc(cx,cy,R0,0,7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 22; g.beginPath(); g.arc(cx,cy,R0-24,0,7); g.stroke();
  g.lineWidth = 4; [R0-70,R0-150].forEach(r=>{ g.beginPath(); g.arc(cx,cy,r,0,7); g.stroke(); });
  g.fillStyle = 'rgba(255,255,255,.85)'; g.font = '700 30px Raleway, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const txt = back ? 'DAY WON  •  DAY WON  •  DAY WON  •  ' : (T('share.tagline', 'ONE DAY AT A TIME') + '  •  ').repeat(2);
  for (let i=0;i<txt.length;i++){ const a = i/txt.length*Math.PI*2 - Math.PI/2; g.save(); g.translate(cx+Math.cos(a)*(R0-110), cy+Math.sin(a)*(R0-110)); g.rotate(a+Math.PI/2); g.fillText(txt[i],0,0); g.restore(); }
  g.fillStyle = '#fff';
  if (back) { g.font = '900 92px "Space Grotesk", sans-serif'; g.fillText('DAY', cx, cy-52); g.fillText('WON', cx, cy+52); }
  else { g.font = `700 ${String(n).length>2?150:190}px Raleway, sans-serif`; g.fillText(String(n), cx, cy-14); g.font = '700 44px "JetBrains Mono", monospace'; g.fillText(n===1?'DAY':'DAYS', cx, cy+110); }
  return {img:c, deep:hx(P.deep), bg:[hx(P.pastel), hx(P.light)]};
}
async function makeReel(n, onProgress){
  const W = 720, H = 1280, k = W/1080, D = 5200, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const front = coinFace(n, false), back = coinFace(n, true);
  const bgc = document.createElement('canvas'); bgc.width = W; bgc.height = H; const bg = bgc.getContext('2d');
  const gr = bg.createRadialGradient(W/2,H*.45,60*k,W/2,H*.45,1300*k); gr.addColorStop(0,'#ffffff'); gr.addColorStop(.45,front.bg[0]); gr.addColorStop(1,front.bg[1]); bg.fillStyle = gr; bg.fillRect(0,0,W,H);
  const ease = x => 1 - Math.pow(1 - x, 3), clamp = x => Math.max(0, Math.min(1, x));
  const line1 = Tf('share.day', 'Day {n}.', {n}), line2 = shareLine(n);
  function frame(ms){
    const t = ms / 1000; g.drawImage(bgc, 0, 0); g.save(); g.scale(k, k);
    const land = 1.9, drop = clamp(t / land), y = -420 + (800 + 420) * ease(drop) + (t > land ? Math.sin((t - land) * 2.2) * 10 * Math.exp(-(t - land) * .6) : 0);
    const ang = 8 * Math.PI * ease(clamp(t / 2.3)), cs = Math.cos(ang), sn = Math.sin(ang), R0 = 330;
    // shadow on the "floor"
    g.fillStyle = `rgba(10,20,80,${.08 + .14 * ease(drop)})`; g.beginPath(); g.ellipse(540, 1190, 260 * (.4 + .6 * ease(drop)), 34, 0, 0, 7); g.fill();
    // edge, then face, squashed by the flip
    g.save(); g.translate(540, y); g.scale(1, Math.max(Math.abs(cs), .02));
    g.fillStyle = front.deep; g.beginPath(); g.arc(0, 26 * Math.sign(cs || 1) * Math.min(1, Math.abs(sn) * 3), R0, 0, 7); g.fill();
    g.drawImage(cs >= 0 ? front.img : back.img, -360, -360, 720, 720); g.restore();
    // words
    const a = ease(clamp((t - 2.0) / .8));
    g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#0a0a0a'; g.font = '500 150px Raleway, sans-serif'; g.fillText(line1, 540, 1400 + 40 * (1 - a));
    g.fillStyle = '#262626'; g.font = '500 76px Raleway, sans-serif'; g.fillText(line2, 540, 1520 + 40 * (1 - a));
    g.globalAlpha = 1; g.fillStyle = '#0a0a0a'; g.font = '900 52px "Space Grotesk", sans-serif'; g.fillText('DAY WON', 540, 1780);
    g.font = '500 30px "JetBrains Mono", monospace'; g.fillStyle = '#525252'; g.fillText(T('share.tagline', 'ONE DAY AT A TIME'), 540, 1840);
    g.restore();
  }
  frame(0);
  const mime = ['video/mp4;codecs=avc1.42E01E','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(m => MediaRecorder.isTypeSupported?.(m)) || '';
  const rec = new MediaRecorder(c.captureStream(30), mime ? {mimeType:mime, videoBitsPerSecond:5e6} : {videoBitsPerSecond:5e6}), chunks = [];
  rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  const stopped = new Promise(r => rec.onstop = r);
  rec.start(250);
  await new Promise(done => { const t0 = performance.now(); const tick = () => { const ms = performance.now() - t0; frame(Math.min(ms, D)); onProgress?.(ms / D);
    if (ms < D) requestAnimationFrame(tick); else done(); }; requestAnimationFrame(tick); });
  rec.stop(); await stopped;
  const type = (rec.mimeType || mime || 'video/webm').split(';')[0];
  return new File([new Blob(chunks, {type})], `day-won-${n}.${type.includes('mp4') ? 'mp4' : 'webm'}`, {type});
}
async function shareReel(n, plat){
  if (!n) return;
  const name = (PLATS.find(x=>x[0]===plat)||[])[1] || 'your app', link = (PLATS.find(x=>x[0]===plat)||[])[2];
  closeModal();
  dialog(`<div class="k">Reel</div><h3>Flipping your chip…</h3><p>Recording a 5-second video. Keep this page open.</p><div class="qbar"><i id="rbar" style="width:0"></i></div>`);
  let file;
  try { file = await makeReel(n, x => { const b = $('#rbar'); if (b) b.style.width = Math.min(100, x * 100) + '%'; }); }
  catch { closeDlg(); toast("This browser can't record video. Sharing a photo instead."); return shareStory(n, plat); }
  const url = URL.createObjectURL(file), text = shareText(n);
  const where = plat === 'more' ? 'any app' : name, kind = plat === 'snapchat' ? 'Spotlight or Story' : plat === 'more' ? 'post' : 'Reel';
  dialog(`<div class="k">Reel ready</div><h3>Day ${n}, flipped.</h3><video src="${url}" autoplay loop muted playsinline></video>
    <div class="row2"><button class="ghost dark" data-s>Share to ${esc(where)}</button><button class="ghost" data-d>Save video</button></div>
    <p class="fine">In ${esc(where)}, choose it from your camera roll as a ${kind}.${file.type.includes('webm') ? ' This browser made a .webm video. If the app won\'t take it, make the reel on your phone.' : ''}</p>
    <button class="link" data-x>Close</button>`, box => {
    const save = () => { const a = document.createElement('a'); a.href = url; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); };
    box.querySelector('[data-d]').onclick = () => { save(); toast('Video saved'); };
    box.querySelector('[data-s]').onclick = async () => {
      if (navigator.canShare?.({files:[file]})) { try { await navigator.share({files:[file], text}); return; } catch (e) { if (e.name === 'AbortError') return; } }
      save(); toast(`Video saved. In ${where}, post it from your camera roll.`);
      if (link) { const a = document.createElement('a'); a.href = link; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
    };
    box.querySelector('[data-x]').onclick = () => { closeDlg(); setTimeout(() => URL.revokeObjectURL(url), 1000); };
  });
}

/* ============ notes: grey examples that vanish when typing ============ */
const NOTE_EX = 'For example:\n1. Got paid, cash in my pocket\n2. Argument with someone close\n3. Home alone and bored at night\n4. Drove past the old spot\n5. Stressed after work\n6. Saw it on my phone\n7. Couldn\'t sleep\n8. Felt like I\'d earned it\n9. Someone offered\n10. Craving at 9pm, called my sponsor and it passed';

/* ============ stay signed in (this device only) ============
   The password-derived key is kept in IndexedDB as a non-extractable CryptoKey: the page can use it, but can't read it out. */
const idb = (() => { let dbp;
  const open = () => dbp ||= new Promise((res, rej) => { const r = indexedDB.open('daywon', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const run = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction('kv', mode); const q = fn(t.objectStore('kv')); t.oncomplete = () => res(q?.result); t.onerror = () => rej(t.error); }); };
  return { get:k => run('readonly', s => s.get(k)), set:(k,v) => run('readwrite', s => s.put(v,k)), del:k => run('readwrite', s => s.delete(k)) }; })();
function remember(){ if (S.user && S.key) idb.set('session', {id:S.user, key:S.key}).catch(() => toast("This browser can't keep you signed in.")); }
function forget(){ try { idb.del('session').catch(() => {}); } catch {} }
async function restoreSession(){
  const ses = await Promise.race([idb.get('session'), new Promise(r => setTimeout(() => r(null), 1200))]);
  if (!ses?.id || !ses.key) return;
  const raw = store.get(ses.id); if (!raw) return forget();
  const rec = JSON.parse(raw); let data; try { data = await unseal(ses.key, rec); } catch { return forget(); }
  Object.assign(S, {user:ses.id, key:ses.key, salt:unb64(rec.salt), guest:false, profile:data.profile, log:data.log||{}, history:data.history||[], meta:{...freshMeta(), ...(data.meta||{})}});
  if (data.theme && data.theme !== S.theme) setTheme(data.theme, false);
  renderAll(); recordVisit();
  if (S.profile && CFG.dailyCheckin && S.meta.checkin !== today()) showToday();
}

/* ============ download the plan as an Excel file (.xlsx, built here with no library) ============ */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(files){ // files: [[name, string]], stored without compression
  const parts = [], central = []; let off = 0;
  const u16 = v => [v & 255, (v >>> 8) & 255], u32 = v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
  for (const [name, text] of files) {
    const nb = enc.encode(name), db = enc.encode(text), c = crc32(db);
    const head = [...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(db.length), ...u32(db.length), ...u16(nb.length), ...u16(0)];
    parts.push(new Uint8Array(head), nb, db);
    central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(db.length), ...u32(db.length), ...u16(nb.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), nb);
    off += head.length + nb.length + db.length;
  }
  const csize = central.reduce((a, b) => a + b.length, 0);
  return new Blob([...parts, ...central, new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(csize), ...u32(off), ...u16(0)])], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
function xlsx(sheets){
  const x = v => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const col = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const ws = sh => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    (sh.freeze ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` : '') +
    `<cols>${sh.widths.map((w, i) => `<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>` +
    sh.rows.map((r, ri) => `<row r="${ri+1}">${r.map((v, ci) => { const ref = col(ci) + (ri+1), st = ri === 0 && sh.freeze ? 1 : 2;
      return typeof v === 'number' ? `<c r="${ref}" s="${st}"><v>${v}</v></c>` : `<c r="${ref}" t="inlineStr" s="${st}"><is><t xml:space="preserve">${x(v)}</t></is></c>`; }).join('')}</row>`).join('') + `</sheetData></worksheet>`;
  const files = [
    ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((sh, i) => `<sheet name="${x(sh.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0E2AC5"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment wrapText="1" vertical="top"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...sheets.map((sh, i) => [`xl/worksheets/sheet${i+1}.xml`, ws(sh)]),
  ];
  return zip(files);
}
function downloadXlsx(){
  const p = S.profile; if (!p) return toast('Answer the questions first.');
  const pl = buildPlan(p), lab = {sober:'Sober', told:'Slipped, told someone', slip:'Slipped'};
  const sheets = [
    {name:'Read me', widths:[90], rows:[
      [`Day Won: ${p.nick ? p.nick + "'s" : 'my'} ${pl.length}-day plan`], [`Made ${fmtDate(today(), {month:'long', day:'numeric', year:'numeric'})}. Day 1: ${fmtDate(p.start, {month:'long', day:'numeric', year:'numeric'})}.`], [''],
      ['Open this file in Excel, or upload it to Google Sheets (in Google Drive: New, File upload, then open it with Google Sheets).'],
      ['Tabs: Plan (one step a day), Safety, Numbers, Relapse plan' + (myApps(p).length ? ', Apps to block.' : '.')],
      ['This file is not locked with your password. Keep it somewhere private.'], [''],
      ['Need someone right now? ' + (p.country === 'US' || !p.country ? 'Call or text 988, or call SAMHSA at 1-800-662-4357 (free, 24/7).' : `${C_(p).crisis.n}${C_(p).crisis.p ? ': ' + C_(p).crisis.p : ''}. Emergency: ${C_(p).emergency}.`)]]},
    {name:'Plan', freeze:1, widths:[6,16,60,44,40,20,10,40], rows:[['Day','Date','Today\'s step','Support','Link','How it went','Step done','Triggers and notes'],
      ...pl.map((d, i) => [i + 1, fmtDate(d.date, {weekday:'short', month:'short', day:'numeric', year:'numeric'}), d.step, d.sup, d.url || '', lab[S.log[i]?.status] || '', S.log[i]?.done ? 'Yes' : '', S.log[i]?.notes || ''])]},
    {name:'Safety', freeze:1, widths:[36,80], rows:[['What','What to do'], ...safetyRows(p).map(r => [r[0], r[1]])]},
    {name:'Numbers', freeze:1, widths:[38,20,46,50], rows:[['Who','Phone','Website','When to use it'], ...numberRows(p).map(r => [r.n, r.p || '', r.u || '', r.use || ''])]},
    {name:'Relapse plan', freeze:1, widths:[32,70,50], rows:[['When','What to do','Fill in'], ...relapseRows(p).map(r => [r[0], r[1], r[2]])]},
  ];
  const apps = myApps(p); if (apps.length) sheets.push({name:'Apps to block', freeze:1, widths:[26,90,10], rows:[['App','How to block it','Blocked'], ...apps.map(a => [a.n, APP_TIP[a.c], S.meta.blocked?.[a.k] ? 'Yes' : ''])]});
  const blob = xlsx(sheets), u = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = u; a.download = `day-won-plan-${today()}.xlsx`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  toast('Plan downloaded. Open it in Excel or upload it to Google Sheets.');
}

/* ============ language ============
   Chrome's built-in translator runs on the device, so nothing leaves it. Other browsers can use Google Translate, after a warning. */
const LANGS = [['en','English'],['es','Español'],['fr','Français'],['pt','Português'],['de','Deutsch'],['it','Italiano'],['vi','Tiếng Việt'],['tl','Tagalog'],['zh','中文'],['ko','한국어'],['ja','日本語'],['ar','العربية'],['hi','हिन्दी'],['ru','Русский']];
const LT = { code:'en', tr:null, orig:new Map(), done:new WeakMap(), cache:new Map(), mo:null, q:new Set(), t:0 };
const SKIP = 'script,style,textarea,input,select,#cover,.mark,[translate=no],.notranslate';
function trNodes(root, out){
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => /\p{L}/u.test(n.nodeValue) && !n.parentElement?.closest(SKIP) ? 1 : 3});
  let n; while ((n = w.nextNode())) out.add(n);
  if (root.querySelectorAll) [root, ...root.querySelectorAll('[placeholder],[aria-label],[title]')].forEach(el => {
    if (el.hasAttribute?.('placeholder') || el.hasAttribute?.('aria-label') || el.hasAttribute?.('title')) if (!el.closest('#cover,.mark,#langBtn')) out.add(el); });
}
async function trText(src){ if (LT.cache.has(src)) return LT.cache.get(src); const p = LT.tr.translate(src).catch(() => src); LT.cache.set(src, p); return p; }
async function trApply(items){
  const tr = LT.tr; if (!tr) return;
  await Promise.all([...items].map(async n => {
    if (n.nodeType === 3) {
      if (!n.isConnected) return; const cur = n.nodeValue; if (LT.done.get(n) === cur) return;
      LT.orig.set(n, cur); const m = cur.match(/^(\s*)([\s\S]*?)(\s*)$/); const out = m[1] + await trText(m[2]) + m[3];
      if (LT.tr === tr && n.nodeValue === cur) { n.nodeValue = out; LT.done.set(n, out); }
    } else ['placeholder','aria-label','title'].forEach(async a => { const v = n.getAttribute(a); if (!v || !/\p{L}/u.test(v) || n.dataset['tr' + a.replace('-','')] === v) return;
      n.dataset['o' + a.replace('-','')] ??= v; const out = await trText(v); if (LT.tr === tr) { n.setAttribute(a, out); n.dataset['tr' + a.replace('-','')] = out; } });
  }));
}
function trWatch(){
  if (LT.mo) return;
  LT.mo = new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') LT.q.add(m.target); else m.addedNodes.forEach(n => n.nodeType === 3 ? LT.q.add(n) : n.nodeType === 1 && trNodes(n, LT.q)); }
    clearTimeout(LT.t); LT.t = setTimeout(() => { const q = LT.q; LT.q = new Set(); trApply([...q].filter(n => n.nodeType !== 3 || (/\p{L}/u.test(n.nodeValue) && !n.parentElement?.closest(SKIP)))); }, 60); });
  LT.mo.observe(document.body, {childList:true, subtree:true, characterData:true});
}
async function onDevice(code, quiet){
  if (!('Translator' in self)) return false;
  try {
    const a = await Promise.race([Translator.availability({sourceLanguage:'en', targetLanguage:code}), new Promise(r => setTimeout(() => r('unavailable'), 2500))]); if (a === 'unavailable' || (quiet && a !== 'available')) return false;
    if (a !== 'available') toast('Getting the language ready on this device…');
    const tr = await Promise.race([Translator.create({sourceLanguage:'en', targetLanguage:code}), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 45000))]);
    resetLang(); LT.tr = tr; LT.code = code; LT.cache.clear(); const all = new Set(); trNodes(document.body, all); await trApply(all); trWatch();
    document.documentElement.lang = code; return true;
  } catch { return false; }
}
function resetLang(){
  LT.tr = null; LT.mo?.disconnect(); LT.mo = null;
  LT.orig.forEach((v, n) => { if (n.isConnected) n.nodeValue = v; }); LT.orig.clear();
  $$('[data-oplaceholder],[data-oaria-label],[data-otitle]').forEach(el => ['placeholder','aria-label','title'].forEach(a => { const k = a.replace('-',''); if (el.dataset['o' + k] != null) { el.setAttribute(a, el.dataset['o' + k]); delete el.dataset['o' + k]; delete el.dataset['tr' + k]; } }));
  document.documentElement.lang = 'en'; LT.code = 'en';
}
const gCode = c => c === 'zh' ? 'zh-CN' : c;
function googleTranslate(code){
  document.cookie = `googtrans=/en/${gCode(code)};path=/`;
  const sel = document.querySelector('.goog-te-combo'); if (sel) { sel.value = gCode(code); sel.dispatchEvent(new Event('change')); return; }
  if ($('#gtEl')) return;
  const d = document.createElement('div'); d.id = 'gtEl'; d.hidden = true; document.body.appendChild(d);
  window.gtInit = () => { try { new google.translate.TranslateElement({pageLanguage:'en', autoDisplay:false}, 'gtEl'); } catch {} };
  const s = document.createElement('script'); s.src = 'https://translate.google.com/translate_a/element.js?cb=gtInit';
  s.onerror = () => toast("Translation couldn't load here. Try your browser's own Translate option."); document.head.appendChild(s);
}
function setLangBadge(code){ const b = $('#langCode'); b.hidden = code === 'en'; b.textContent = code; }
async function setLang(code){
  closeDlg();
  const was = store.get('grounded.langMode');
  if (code === 'en') { store.del('grounded.lang'); store.del('grounded.langMode'); setLangBadge('en');
    if (was === 'google') { document.cookie = 'googtrans=;path=/;max-age=0'; document.cookie = `googtrans=;path=/;domain=${location.hostname};max-age=0`; document.cookie = `googtrans=;path=/;domain=.${location.hostname.replace(/^www\./,'')};max-age=0`; location.reload(); return; }
    resetLang(); return; }
  if (await onDevice(code)) { store.set('grounded.lang', code); store.set('grounded.langMode', 'device'); setLangBadge(code); toast('Translated on this device. Nothing was sent anywhere.'); return; }
  dialog(`<h3>Translate with Google?</h3><p>This browser can't translate on the device, so Google Translate would do it. Google would see the words on this page, including your plan.</p><p>Your browser's own Translate option is another choice: on iPhone, tap <b>aA</b> in Safari's address bar.</p>
    <div class="row2"><button class="ghost dark" data-y>Use Google Translate</button><button class="ghost" data-n>Cancel</button></div>`, c => {
    c.querySelector('[data-n]').onclick = closeDlg;
    c.querySelector('[data-y]').onclick = () => { closeDlg(); store.set('grounded.lang', code); store.set('grounded.langMode', 'google'); setLangBadge(code); googleTranslate(code); };
  });
}
function langDlg(){
  const cur = store.get('grounded.lang') || 'en';
  dialog(`<div class="k">Language</div><h3>Choose a language</h3><div class="langs" translate="no">${LANGS.map(([c, l]) => `<button type="button" data-l="${c}" class="${c === cur ? 'on' : ''}" lang="${c}">${l}</button>`).join('')}</div>
    <p class="fine">Translations are made by a computer, so a few words may be off. Phone numbers and links stay the same.</p><button class="link" data-x>Close</button>`, c => {
    c.querySelectorAll('[data-l]').forEach(b => b.onclick = () => setLang(b.dataset.l)); c.querySelector('[data-x]').onclick = closeDlg; });
}
async function initLang(){
  const code = store.get('grounded.lang'), mode = store.get('grounded.langMode'); if (!code || code === 'en') return;
  setLangBadge(code);
  if (mode === 'google') return googleTranslate(code);
  if (!(await onDevice(code, true))) toast('Tap the globe to turn your language back on.');
}

/* ============ tips and tricks ============ */
const TIPS_GENERAL = [
  ['Ride the wave','Notice where you feel the urge, give it a number from 1 to 10, and breathe while you watch it. Urges rise, peak and fall like a wave, usually within about 30 minutes.'],
  ['Wait 15 minutes','Tell yourself "not now, maybe later" and set a timer. Do one thing from the distraction list. Most of the time, "later" never comes.'],
  ['HALT check','Are you Hungry, Angry, Lonely or Tired? Fix that first: eat, vent to someone, call someone, or rest.'],
  ['Play the tape forward','Picture tonight, tomorrow morning and next week if you use. Then picture them if you don\'t.'],
  ['Change the room','Leave where you are. Go outside, take a walk, or go somewhere public where using isn\'t an option.'],
  ['Call or text someone','Your supporter, your sponsor, a meeting friend, or 988. Saying "I\'m having an urge" out loud takes away a lot of its power.'],
  ['Cold water reset','Splash cold water on your face or hold ice for 30 seconds. It slows your heart rate fast. It\'s a skill from DBT therapy.'],
  ['Box breathing','Breathe in for 4, hold for 4, out for 4, hold for 4. Do it 4 times.'],
  ['Name it','Say it out loud: "This is a craving. It feels strong, and it will pass." Urges lose power when you call them what they are.'],
  ['5-4-3-2-1','Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell and 1 you taste. It pulls your mind back to right now.'],
];
const TIPS_FOR = {
  alcohol:[['Hold a drink','At social things, keep a soda or seltzer with lime in your hand. Fewer people offer you one.'],['Have your line ready','"I\'m not drinking tonight" is enough. No reason needed.'],['Clear the house','Don\'t keep any alcohol at home, not even "for guests".'],['Plan your exit','Arrive with your own ride and a time to leave.'],['Withdrawal can be dangerous','Shaking, sweating, a racing heart or seeing things after stopping heavy drinking means get medical help now.','warn']],
  opioids:[['Never use alone','If you slip, don\'t be alone. In the US, the Never Use Alone line (800-484-3731) stays on the phone and sends help if you stop answering.','warn'],['Carry naloxone','Keep Narcan with you and tell people where it is. Many pharmacies sell it without a prescription.'],['Your tolerance drops fast','After even a few days off, an old dose can kill. This is when most overdoses happen.','warn'],['Ask about medicine','Buprenorphine or methadone cut cravings and the risk of dying. Ask a doctor or call your helpline.']],
  cocaine:[['Cut off the cash','Give your cards to someone you trust, or set daily limits. Cash in your pocket is a top trigger.'],['Skip the drink','Alcohol and cocaine go together for a lot of people. Staying off one protects you from the other.'],['Change the number','Delete dealer contacts and block them. Change your number if you need to.'],['The crash passes','Low mood and tiredness in the first weeks are normal and get better. Talk to a doctor if it\'s heavy.']],
  meth:[['Sleep and eat','Regular meals and sleep make cravings weaker. Set alarms for both.'],['Delete the contacts','Block dealers and people you used with. Change your number if you need to.'],['Stay busy at night','Late nights are the riskiest. Plan your evenings, hour by hour, for the first month.'],['Your brain heals','Brain scans show dopamine levels recovering after about a year without meth. The fog does lift.']],
  cannabis:[['The first two weeks are the worst','Bad sleep, irritability and strange dreams are normal withdrawal and fade, usually within a couple of weeks.'],['Replace the wind-down','Swap the evening smoke for a shower, tea, a walk or a show with someone.'],['Move in the evening','A walk or workout after dinner helps with sleep and restlessness.'],['Clear your stuff out','Throw out the gear, not just what\'s left.']],
  benzos:[['Don\'t stop suddenly','Stopping benzos all at once can cause seizures. Taper slowly with a doctor.','warn'],['Plan for sleep','Build a sleep routine: same time every night, no screens in bed, dark room.'],['Anxiety comes back for a while','Rebound anxiety is common and fades. Breathing exercises and walks help.']],
  nicotine:[['Cravings are short','Most nicotine cravings last only a few minutes. Delay, breathe deeply, drink water, do something.'],['Use the patch or gum','Nicotine patches, gum or lozenges make quitting much more likely to work. Many quitlines give them free.'],['Keep your mouth busy','Gum, mints, a toothpick or crunchy snacks.'],['Change the routine','If you smoked with coffee, switch to tea or move where you drink it.']],
  gambling:[['Block it','Self-exclude on every betting app, install BetBlocker or Gamban, and turn on your bank\'s gambling block.'],['Hand over the money','Let someone you trust hold your cards or check your accounts for a while.'],['Chasing is the urge talking','"Just one more to win it back" is how losses grow. Stop and walk away.'],['Mute the games','Turn off odds alerts and betting ads, and watch games with people who don\'t bet.']],
  sex:[['Phone out of the bedroom','Charge it in another room at night.'],['Doors open','Use devices in shared spaces, not behind closed doors.'],['Block and filter','Use a content filter and let your accountability partner hold the password.'],['Late nights and loneliness','Those are the big triggers. Plan a call, a show with someone, or sleep.']],
  gaming:[['Grayscale mode','Turn your phone to grayscale. It makes screens a lot less pulling.'],['Out of sight','Put the console or phone in another room at set times.'],['Replace, don\'t just remove','Pick an offline hobby for the hours you used to play.'],['Remove saved cards','Take payment cards out of game stores and app stores.']],
  food:[['Don\'t skip meals','Eat every 3 to 4 hours. Long gaps and strict diets are among the biggest binge triggers.'],['Pause and check','Ask: am I hungry in my body, or is this a feeling? If it\'s a feeling, wait 15 minutes and keep your hands busy.'],['Make it harder','Keep binge foods out of the house and remove saved cards from delivery apps.'],['No making up for it','After a binge, eat your next meal at the normal time. Skipping it to make up for it sets up the next binge.'],['Get checked if you purge','If you make yourself sick, use laxatives or are losing weight fast, see a doctor soon. That needs medical care.','warn']],
  other:[['Know your pattern','Write down the time, place and feeling before each urge. Patterns show up within a week.'],['Make it harder','Add steps between you and the habit: delete, block, hand over, move it away.']],
};
const DISTRACT = [['🚶','Walk outside for 20 minutes'],['🚿','Take a hot or cold shower'],['📞','Call or text a friend'],['🤝','Go to a meeting, online or in person'],['🍳','Cook a real meal'],['💪','20 push-ups or a workout'],['🎧','Put on a playlist and move'],['🧽','Clean one small area'],['🧩','Do a puzzle or a game (no betting)'],['📓','Write down what you feel'],['🎨','Draw, paint or make something'],['📚','Read a few pages'],['🐕','Spend time with a pet'],['🌱','Water the plants or garden'],['🙏','Pray or meditate for 5 minutes'],['🍵','Make tea and sit outside'],['🫶','Help someone with something'],['😴','Take a nap'],['🍬','Chew gum or have a mint'],['🎬','Watch something with someone']];
const tipsGeneral = () => TIPS_GENERAL.map(([t,d],i) => [T(`tip.general.${i}.t`, t), T(`tip.general.${i}.d`, d)]).filter(x => x[0].trim());
const tipsFor = k => (TIPS_FOR[k] || []).map(([t,d,w],i) => [T(`tip.${k}.${i}.t`, t), T(`tip.${k}.${i}.d`, d), w]).filter(x => x[0].trim());
const distract = () => DISTRACT.map(([e,t],i) => [e, T(`dist.${i}`, t)]).filter(x => x[1].trim());
let tipTab = 'general', tipAdd = null, tipPicked = false, tricks = null, tricksCat = 'all', distPick = -1;
const ADD_LABEL = k => (ADD[k]?.l || k).replace(/ or .*/,'');
function renderTools(){
  const urges = (S.meta.urges || []).filter(u => u.passed).length;
  $('#tools').innerHTML = `<button class="tool hot" data-tool="timer"><span class="orb">${IC.bell}</span><span>${Th('tips.tool.timer', 'Start an urge timer')}<small>${Th('tips.tool.timer.sub', '15 minutes, with breathing')}</small></span></button>
    <button class="tool" data-tool="halt"><span class="orb">${IC.users}</span><span>${Th('tips.tool.halt', 'HALT check')}<small>${Th('tips.tool.halt.sub', 'Hungry, angry, lonely or tired?')}</small></span></button>
    <a class="tool" href="tel:988"><span class="orb">${IC.phone}</span><span>${Th('tips.tool.call', 'Talk to someone now')}<small>${Th('tips.tool.call.sub', 'Call or text 988, any hour')}</small></span></a>
    ${S.user ? `<div class="tool"><span class="orb">${esc(urges)}</span><span>${Th('tips.tool.urges', 'Urges ridden out')}<small>${Th('tips.tool.urges.sub', 'Every one you wait out counts.')}</small></span></div>` : ''}`;
  $('#tools [data-tool=timer]').onclick = () => urgeTimer();
  $('#tools [data-tool=halt]').onclick = haltDlg;
}
function renderTips(){
  if (!$('#tipsBox')) return;
  $('#tips').hidden = !CFG.tips; $$('[data-go=tips]').forEach(a => a.hidden = !CFG.tips); $('#slipBtn').hidden = !CFG.tips;
  renderTools();
  const mine = S.profile?.addictions?.length ? S.profile.addictions : ['alcohol'];
  if (!tipAdd || !TIPS_FOR[tipAdd] || (!tipPicked && !mine.includes(tipAdd))) tipAdd = mine.find(a => TIPS_FOR[a]) || 'alcohol';
  const tabs = [['general',T('tips.tab.general','General')],['for',T('tips.tab.for','For your urge')],['distract',T('tips.tab.distract','Distractions')],['tricks',T('tips.tab.tricks','User tricks')]];
  const box = $('#tipsBox');
  let body = '';
  if (tipTab === 'general') body = `<div class="tipList">${tipsGeneral().map(([t,d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>`;
  if (tipTab === 'for') body = `<div class="addPick">${Object.keys(TIPS_FOR).map(k => `<button data-add="${k}" class="${k===tipAdd?'on':''}">${esc(ADD_LABEL(k))}</button>`).join('')}</div>
    <div class="tipList">${tipsFor(tipAdd).map(([t,d,w]) => `<div class="${w||''}"><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div>`;
  if (tipTab === 'distract') body = `<p class="fine">${Th('tips.distract.intro', 'The best distractions get you moving, get you outside or get you talking to someone.')}</p><button class="ghost dark" id="pickOne" style="margin-top:10px">${Th('tips.distract.pick', 'Pick one for me')}</button>
    <div class="dist">${distract().map(([i,t],k) => `<div class="${k===distPick?'pick':''}"><i aria-hidden="true">${i}</i>${esc(t)}</div>`).join('')}</div>`;
  if (tipTab === 'tricks') body = tricksHtml();
  box.innerHTML = `<div class="ptabs" role="tablist">${tabs.map(([k,l]) => `<button data-tt="${k}" class="${k===tipTab?'on':''}">${esc(l)}</button>`).join('')}</div>${body}`;
  box.querySelectorAll('[data-tt]').forEach(b => b.onclick = () => { tipTab = b.dataset.tt; renderTips(); if (tipTab === 'tricks' && !tricks) loadTricks(); });
  box.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { tipAdd = b.dataset.add; tipPicked = true; renderTips(); });
  box.querySelector('#pickOne')?.addEventListener('click', () => { const dl = distract(); distPick = Math.floor(Math.random() * dl.length); renderTips(); toast(dl[distPick][1] + '. Go.'); });
  if (tipTab === 'tricks') bindTricks(box);
}
function haltDlg(){
  dialog(`<div class="k">${Th('halt.k', 'HALT check')}</div><h3>${Th('halt.title', 'Which one is it?')}</h3>
    <div class="tipList"><div><b>${Th('halt.hungry', 'Hungry')}</b><p>${Th('halt.hungry.d', 'Eat something real, even small. Low blood sugar makes urges louder.')}</p></div><div><b>${Th('halt.angry', 'Angry')}</b><p>${Th('halt.angry.d', 'Walk it off, write it down, or vent to someone before you decide anything.')}</p></div>
    <div><b>${Th('halt.lonely', 'Lonely')}</b><p>${Th('halt.lonely.d', 'Text or call one person now. Or join an online meeting: there\'s one every hour.')}</p></div><div><b>${Th('halt.tired', 'Tired')}</b><p>${Th('halt.tired.d', 'Rest, shower or lie down for 20 minutes. Everything is harder tired.')}</p></div></div>
    <button class="cta" data-x style="margin-top:14px">${Th('halt.ok', 'Got it')}<span class="orb">${IC.chev}</span></button>`, c => c.querySelector('[data-x]').onclick = closeDlg);
}
function urgeTimer(mins = 15){
  let left = mins * 60, timer = 0, before = 6, k = 0; const total = left, R = 90, C = 2 * Math.PI * R;
  const prompts = [T('urge.first', 'Breathe in slowly… and out.'), ...tipsGeneral().map(t => t[1].split('. ')[0] + '.'), T('urge.last', 'Still here. Still sober. Keep going.')];
  dialog(`<div class="k">${Th('urge.k', 'Urge timer')}</div><h3>${Th('urge.title', 'Ride it out.')}</h3>
    <div class="urgeLvl"><span>${Th('urge.strong', 'How strong?')}</span><input type="range" min="1" max="10" value="6" id="uBefore"><b id="uBv">6</b></div>
    <div class="ring"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="${R}" stroke="rgba(14,42,197,.12)"/><circle id="uArc" cx="100" cy="100" r="${R}" stroke="#0e2ac5" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg><i></i><b id="uT">${mins}:00</b></div>
    <p class="uprompt" id="uP">${esc(prompts[0])}</p>
    <div class="row2" style="justify-content:center"><button class="ghost dark" data-pass>${Th('urge.passed', 'It passed')}</button><button class="ghost" data-call>${Th('urge.still', 'Still strong')}</button></div>
    <div class="row2" style="justify-content:center;margin-top:8px">${[5,15,30].map(m => `<button class="link" data-m="${m}">${m} min</button>`).join('')}<button class="link" data-x>Close</button></div>`, c => {
    const stop = () => clearInterval(timer);
    const tick = () => { left = Math.max(0, left - 1); const m = Math.floor(left / 60), s2 = left % 60;
      const tEl = c.querySelector('#uT'); if (!tEl) return stop(); tEl.textContent = `${m}:${pad(s2)}`;
      c.querySelector('#uArc').setAttribute('stroke-dashoffset', String(C * (1 - left / total)));
      if (left % 30 === 0) c.querySelector('#uP').textContent = prompts[(++k) % prompts.length];
      if (!left) { stop(); c.querySelector('#uP').textContent = 'Time. How is it now? If it passed, tap "It passed".'; } };
    timer = setInterval(tick, 1000);
    c.querySelector('#uBefore').oninput = e => { before = +e.target.value; c.querySelector('#uBv').textContent = before; };
    const log = passed => { if (S.user) { S.meta.urges = [...(S.meta.urges || []), {ts:Date.now(), before, mins:Math.round((total - left) / 60), passed}].slice(-500); save(); } };
    c.querySelector('[data-pass]').onclick = () => { stop(); log(true); closeDlg(); renderTools(); toast(T('urge.done', 'Urge ridden out. That\'s a win.')); };
    c.querySelector('[data-call]').onclick = () => { const C2 = S.profile ? C_(S.profile) : COUNTRIES.US;
      c.querySelector('#uP').innerHTML = `Call or text someone now: your supporter, your sponsor, or <a href="tel:${esc(C2.crisis.p || '988')}">${esc(C2.crisis.n)}</a>. You don't have to do this alone.`; };
    c.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { stop(); urgeTimer(+b.dataset.m); });
    c.querySelector('[data-x]').onclick = () => { stop(); log(false); closeDlg(); };
  });
}

/* user tricks: anonymous, checked before they show (unless the admin turns that off) */
const TRICK_CATS = [['general','General'], ...Object.entries(ADD).map(([k,v]) => [k, v.l])];
async function loadTricks(){
  if (!NET) { tricks = []; return; }
  try { const r = await fetch(API + '/api/tricks'); const j = await r.json(); tricks = r.ok ? (j.tricks || []) : []; if (!r.ok) tricks.err = j.error; } catch { tricks = []; tricks.err = 'User tricks are not set up on this site yet.'; }
  if (tipTab === 'tricks') renderTips();
}
function tricksHtml(){
  const list = (tricks || []).filter(t => tricksCat === 'all' || t.cat === tricksCat);
  const catName = k => (TRICK_CATS.find(c => c[0] === k) || [0,'General'])[1];
  return `<p class="fine">${Th('tricks.intro', 'Short tricks from people in recovery. No names, no links. Tap "This helped" on the ones that work for you.')}</p>
    <div class="addPick"><button data-tc="all" class="${tricksCat==='all'?'on':''}">All</button>${TRICK_CATS.map(([k,l]) => `<button data-tc="${k}" class="${tricksCat===k?'on':''}">${esc(l.replace(/ or .*/,''))}</button>`).join('')}</div>
    <div class="tipList">${tricks === null ? '<p class="fine">Loading…</p>' : list.length ? list.map(t => `<div class="trick"><p>${esc(t.t)}</p><div class="trickBar"><span>${esc(catName(t.cat))}</span><button data-help="${esc(t.id)}">This helped · ${t.helped||0}</button><button class="rep" data-rep="${esc(t.id)}">Report</button></div></div>`).join('')
      : `<p class="fine">${esc(tricks.err || 'No tricks here yet. Be the first to share one.')}</p>`}</div>
    <form class="tform" id="tForm"><b style="font:700 15px var(--font-raleway)">${Th('tricks.form', 'Share your trick, anonymously')}</b>
      <textarea name="t" maxlength="280" placeholder="${esc(T('tricks.placeholder', 'What got you through an urge? For example: I keep a cold can of seltzer in the fridge and drink it slowly when a craving hits.'))}"></textarea>
      <div class="row2" style="margin-top:8px;align-items:center"><select name="cat">${TRICK_CATS.map(([k,l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select><button class="ghost dark">Share</button></div>
      <p class="msg" id="tMsg"></p><p class="fine">${Th('tricks.note', 'No names, links, usernames or phone numbers. Tricks are checked before they show up.')}</p></form>`;
}
function bindTricks(box){
  box.querySelectorAll('[data-tc]').forEach(b => b.onclick = () => { tricksCat = b.dataset.tc; renderTips(); });
  const post = async body => { const r = await fetch(API + '/api/tricks', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)}); const j = await r.json().catch(()=>({})); if (!r.ok) throw new Error(j.error || 'User tricks are not set up on this site yet.'); return j; };
  box.querySelectorAll('[data-help]').forEach(b => b.onclick = async () => { try { const j = await post({op:'helped', id:b.dataset.help}); const t = tricks.find(x => x.id === b.dataset.help); if (t) t.helped = j.helped; b.textContent = `This helped · ${j.helped}`; b.disabled = true; } catch (e) { toast(e.message); } });
  box.querySelectorAll('[data-rep]').forEach(b => b.onclick = async () => { try { await post({op:'report', id:b.dataset.rep}); b.textContent = 'Reported'; b.disabled = true; } catch (e) { toast(e.message); } });
  box.querySelector('#tForm').onsubmit = async e => { e.preventDefault(); const f = e.target, m = box.querySelector('#tMsg'); m.className = 'msg ok'; m.textContent = 'Sharing…';
    try { const j = await post({op:'add', text:f.t.value, cat:f.cat.value}); f.t.value = ''; m.textContent = j.pending ? 'Thank you. It will show up once it has been checked.' : 'Thank you. It\'s up.'; if (!j.pending) loadTricks(); }
    catch (err) { m.className = 'msg'; m.textContent = /fetch|Load failed|NetworkError|JSON/i.test(err.message) ? 'User tricks are not set up on this site yet.' : err.message; } };
}

/* ============ fun facts ============ */
const MILES = [[1,'24','HOURS','24 hours','Proving you can make it through one full day.'],[7,'7','DAYS','7 days','Your body starting to detox properly.'],[30,'30','DAYS','30 days','Breaking the daily habit cycle.'],[90,'90','DAYS','90 days','Real neurological healing beginning.'],[180,'6','MONTHS','6 months','Building genuine momentum.'],[365,'1','YEAR','1 year','Proof that you\'ve fundamentally changed.']];
const MORE_FACTS = [
  {t:'20 minutes after the last cigarette, heart rate and blood pressure start to drop. Within about 12 hours, carbon monoxide in the blood falls to normal.', s:'US Surgeon General; CDC'},
  {t:'Even a short walk cuts the strength of a cigarette craving, and the effect lasts for a while after you stop walking.', s:'Taylor, Ussher and Faulkner, Addiction, 2007'},
  {t:'Brain scans of people who stopped using methamphetamine showed their dopamine system recovering after about 14 months.', s:'Volkow et al., Journal of Neuroscience, 2001'},
  {t:'Helping others in recovery helps you: people who helped other members in AA were more likely to stay sober a year later.', s:'Pagano et al., Journal of Studies on Alcohol, 2004'},
  {t:'Alcohol cuts into REM sleep, the dreaming kind. Many people sleep noticeably better a few weeks after they stop drinking.', s:'Ebrahim et al., Alcoholism: Clinical and Experimental Research, 2013'},
];
let factIx = -1;
function renderFacts(){
  if (!$('#miles')) return;
  const days = S.profile ? stats().streak : 0;
  $('#miles').innerHTML = MILES.map(([d,n,u,t,p],i) => [d,n,u,esc(T(`mile.${i}.t`, t)),esc(T(`mile.${i}.d`, p))]).map(([d,n,u,t,p]) => `<li class="${S.profile && days >= d ? 'got' : ''}"><span class="c">${n}<small>${u}</small></span><span><b>${t}</b><p>${p}</p></span></li>`).join('');
  const all = [...FACTS.filter(f => !f.fixed), ...MORE_FACTS]; if (factIx < 0) factIx = Math.floor(Math.random() * all.length);
  const f = all[factIx % all.length];
  $('#factCard').innerHTML = `<div class="k" style="font:10px var(--font-mono);letter-spacing:.22em;text-transform:uppercase;color:var(--blue)">${esc(Tf('facts.count', 'Fun fact {n} of {total}', {n: factIx % all.length + 1, total: all.length}))}</div><p>${esc(f.t)}</p><small>Source: ${esc(f.s)}</small>
    <button class="ghost" id="nextFact" style="margin-top:14px">${Th('facts.next', 'Another fact')}</button>`;
  $('#nextFact').onclick = () => { factIx++; renderFacts(); };
}

/* ============ partner: share the journey, end to end encrypted ============ */
const b64u = buf => b64(buf).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64u = s => unb64(s.replace(/-/g,'+').replace(/_/g,'/') + '==='.slice((s.length + 3) % 4));
const rand = n => b64u(crypto.getRandomValues(new Uint8Array(n)));
const shareKey = raw => crypto.subtle.importKey('raw', unb64u(raw), 'AES-GCM', false, ['encrypt','decrypt']);
async function boxUp(raw, obj){ const iv = crypto.getRandomValues(new Uint8Array(12)), ct = await crypto.subtle.encrypt({name:'AES-GCM', iv}, await shareKey(raw), enc.encode(JSON.stringify(obj))); const out = new Uint8Array(12 + ct.byteLength); out.set(iv); out.set(new Uint8Array(ct), 12); return b64(out); }
async function unbox(raw, data){ const u = unb64(data); return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM', iv:u.slice(0,12)}, await shareKey(raw), u.slice(12)))); }
const shareApi = async (body, get) => { const r = await fetch(get ? API + '/api/share?' + new URLSearchParams(get) : API + '/api/share', get ? {} : {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)}); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Partner sharing is not set up on this site yet.'); return j; };
function shareSnap(){
  const p = S.profile, st = stats(), sh = S.meta.share, o = sh.opts || {}, pl = buildPlan(p);
  return { v:1, name: sh.name || p.nick || 'Your person', country:p.country, start:p.start, len:st.len, dayNo:st.dayNo, chips:st.chips, streak:st.streak, longest:st.longest,
    tries: o.slips ? (S.history||[]).length + 1 : 0, earned: st.earned, updated: Date.now(),
    plan: o.plan ? pl.map((d,i) => ({d:d.date, s:d.step, u:d.sup, k:d.kind, st: o.slips ? (S.log[i]?.status||'') : (S.log[i]?.status === 'sober' ? 'sober' : ''), n: o.notes ? (S.log[i]?.notes||'') : ''})) : [] };
}
let shareT = 0;
function queueShare(){ if (!S.meta.share?.id || !S.profile || !CFG.partner) return; clearTimeout(shareT); shareT = setTimeout(() => pushShare().catch(() => {}), 2500); }
async function pushShare(){ const sh = S.meta.share; const j = await shareApi({op:'put', id:sh.id, token:sh.token, data: await boxUp(sh.key, shareSnap())}); if (j.accepted && !sh.accepted) { sh.accepted = j.accepted; save(); renderAuth(); } }
async function pullPartnerMsgs(){
  const sh = S.meta?.share; if (!sh?.id || !NET) return;
  try { const j = await shareApi(null, {id:sh.id, msgs:1}); sh.accepted = j.accepted || sh.accepted;
    S.partnerMsgs = (await Promise.all((j.msgs || []).map(m => unbox(sh.key, m).catch(() => null)))).filter(Boolean); renderAuth(); } catch {}
}
function partnerNote(){
  const sh = S.meta.share; if (!sh?.id) return '';
  const m = (S.partnerMsgs || [])[0];
  return `<div class="pMsg"><small>${sh.accepted ? 'Your partner is on your team' : 'Waiting for your partner to accept'}</small>${m ? `"${esc(m.t)}"${m.from ? ` <i>— ${esc(m.from)}</i>` : ''}` : sh.accepted ? 'They see your chips and plan, and get the same daily reminders if they turned them on.' : 'Send them the invite link from the Partner button.'}</div>`;
}
function partnerDlg(){
  if (!S.user) return toast('Save your plan with an account first.');
  const sh = S.meta.share;
  if (!sh?.id) {
    dialog(`<div class="k">Partner</div><h3>Invite someone to your journey</h3><p>A partner, a sponsor, a friend or family member. If they accept, they see your plan and chips, get the same daily reminders, and can send you encouragement.</p>
      <label class="f"><span>What should they see you as?</span><input id="shName" maxlength="30" value="${esc(S.profile?.nick || '')}" placeholder="Your first name or a nickname"></label>
      <div class="optRow"><label class="check"><input type="checkbox" id="oPlan" checked> My plan and today's step</label><label class="check"><input type="checkbox" id="oSlips" checked> Slips and tries</label><label class="check"><input type="checkbox" id="oNotes"> My triggers and notes</label></div>
      <p class="fine">Your chips and streak are always shared. Everything is locked with a key that only lives in the invite link, so not even Day Won can read it. You can stop sharing any time.</p>
      <div class="row2"><button class="ghost dark" data-y>Make an invite link</button><button class="ghost" data-x>Cancel</button></div><p class="msg" id="shM"></p>`, c => {
      c.querySelector('[data-x]').onclick = closeDlg;
      c.querySelector('[data-y]').onclick = async () => { const m = c.querySelector('#shM'); m.className = 'msg ok'; m.textContent = 'Making your link…';
        const raw = b64u(await crypto.subtle.exportKey('raw', await crypto.subtle.generateKey({name:'AES-GCM', length:256}, true, ['encrypt','decrypt'])));
        S.meta.share = {id:rand(18), key:raw, token:rand(24), name:c.querySelector('#shName').value.trim(), created:Date.now(), opts:{plan:c.querySelector('#oPlan').checked, slips:c.querySelector('#oSlips').checked, notes:c.querySelector('#oNotes').checked}};
        try { await pushShare(); save(); renderAuth(); partnerDlg(); } catch (e) { S.meta.share = null; m.className = 'msg'; m.textContent = /fetch|Load failed|NetworkError|JSON/i.test(e.message) ? 'Partner sharing is not set up on this site yet.' : e.message; } };
    });
    return;
  }
  const link = `${NATIVE ? SITE : location.origin}/#join=${sh.id}.${sh.key}`;
  const msgs = (S.partnerMsgs || []).slice(0, 5);
  dialog(`<div class="k">Partner</div><h3>${sh.accepted ? 'Your partner is on your team' : 'Send this link to your partner'}</h3>
    <p>${sh.accepted ? `They joined on ${esc(new Date(sh.accepted).toLocaleDateString('en-US', {month:'long', day:'numeric'}))}. They see what you chose to share, updated as you go.` : 'Send it privately, by text or in person. Anyone with the link can see what you share, so only give it to one person.'}</p>
    <div class="linkBox"><input readonly value="${esc(link)}" translate="no"><button class="ghost dark" data-copy>Copy</button></div>
    ${navigator.share ? `<button class="ghost" data-send>Send it…</button>` : ''}
    ${msgs.length ? `<span class="k" style="display:block;margin-top:14px">From your partner</span><div class="msgs">${msgs.map(m => `<div>${esc(m.t)}<small>${esc(new Date(m.ts).toLocaleString('en-US', {month:'short', day:'numeric', hour:'numeric', minute:'2-digit'}))}</small></div>`).join('')}</div>` : ''}
    <div class="row2" style="margin-top:12px"><button class="ghost warn" data-stop>Stop sharing</button><button class="ghost" data-x>Done</button></div>`, c => {
    c.querySelector('[data-copy]').onclick = () => copyText(link);
    c.querySelector('[data-send]')?.addEventListener('click', () => navigator.share({text:T('partner.invite', 'I\'d like you on my team. Open this to join my journey on Day Won:'), url:link}).catch(() => {}));
    c.querySelector('[data-x]').onclick = closeDlg;
    c.querySelector('[data-stop]').onclick = async () => { try { await shareApi({op:'del', id:sh.id, token:sh.token}); } catch {} S.meta.share = null; S.partnerMsgs = []; save(); closeDlg(); renderAuth(); toast('Sharing stopped. The old link no longer works.'); };
  });
}

/* the partner's side: index.html#join=ID.KEY */
const joined = () => { try { return JSON.parse(store.get('grounded.partners') || '[]'); } catch { return []; } };
function closePartner(){ $('#partner').classList.remove('on'); document.documentElement.classList.remove('locked'); calmCheck(); }
async function openPartnerFromLink(){
  const m = location.hash.match(/^#join=([A-Za-z0-9_-]{16,48})\.([A-Za-z0-9_-]{30,60})$/); if (!m) return false;
  history.replaceState(null, '', location.pathname); return openPartner(m[1], m[2]);
}
async function openPartner(id, key){
  $('#partner').classList.add('on'); document.documentElement.classList.add('locked'); calmCheck();
  const pv = $('#pv'); pv.innerHTML = '<p class="p">Opening…</p>';
  let snap, accepted;
  try { const j = await shareApi(null, {id}); snap = await unbox(key, j.data); accepted = j.accepted; }
  catch (e) { pv.innerHTML = `<div class="label">[ Partner ]</div><h2 class="h2">This link doesn't work.</h2><p class="p">${esc(/decrypt|operation/i.test(e.message) ? 'The link looks cut off. Ask for it again.' : e.message)}</p><button class="ghost dark" id="pvBack" style="margin-top:20px">Go to Day Won</button>`;
    pv.querySelector('#pvBack').onclick = () => { closePartner(); openOnb(); }; return true; }
  const mine = joined().find(x => x.id === id);
  if (!mine) {
    pv.innerHTML = `<div class="label">[ Partner invite ]</div><h2 class="h2">${esc(snap.name)} wants you<br>on their team.</h2>
      <p class="p">If you join, you'll see their plan, their chips and how each day went, and you can get the same daily reminders. You can send them encouragement any time.</p>
      <p class="fine" style="max-width:34rem">It's private: their journey is locked with a key in your link. Keep the link to yourself. Nothing about you is needed: no account, no name.</p>
      <div class="row2" style="margin-top:22px"><button class="ghost dark" id="pvJoin">Join their journey</button><button class="ghost" id="pvNo">No thanks</button></div>`;
    pv.querySelector('#pvNo').onclick = () => { closePartner(); openOnb(); };
    pv.querySelector('#pvJoin').onclick = async () => { try { await shareApi({op:'accept', id}); } catch {}
      store.set('grounded.partners', JSON.stringify([...joined().filter(x => x.id !== id), {id, key, name:snap.name}])); renderPartner(id, key, snap); toast(`You joined ${snap.name}'s journey`); };
    return true;
  }
  renderPartner(id, key, snap); return true;
}
function renderPartner(id, key, snap){
  const pv = $('#pv'), today_ = today(), plan = snap.plan || [], ti = plan.findIndex(d => d.d === today_), d = plan[ti];
  const lab = {sober:'Sober', told:'Slipped, told someone', slip:'Slipped'};
  const help = d?.k === 'risk' ? 'Today is a high-risk day for them. Plan a call or time together around their hardest hours.' : snap.streak && [7,30,60,90,180,365].includes(snap.streak) ? `They hit ${snap.streak} days. Celebrate it with them today.` : 'Send a short message. "Proud of you" goes a long way.';
  pv.innerHTML = `<div class="label">[ Partner view ]</div><h2 class="h2">You're on<br>${esc(snap.name)}'s team.</h2>
    <div class="pvGrid"><div><b>${esc(snap.chips)}</b><span>Chips earned</span></div><div><b>${esc(snap.streak)}</b><span>Day streak</span></div><div><b>${esc(Math.min(Math.max(snap.dayNo,1), snap.len))}</b><span>Day of ${esc(snap.len)}</span></div>${snap.tries ? `<div><b>${esc(snap.tries)}</b><span>Try</span></div>` : ''}</div>
    <div class="pvCard"><span class="k" style="font:10px var(--font-mono);letter-spacing:.2em;text-transform:uppercase;color:var(--blue)">How you can help today</span><h4>${esc(help)}</h4>
      ${d ? `<p class="fine" style="margin-top:8px"><b>Their step today:</b> ${esc(d.s)}</p>` : ''}</div>
    <div class="pvCard"><h4>Send encouragement</h4><div class="quick">${['Proud of you.','I\'m here if you need me.','One day at a time.','Want to get food later?','You\'ve got this.'].map(q => `<button data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      <textarea id="pvMsg" maxlength="400" style="width:100%;min-height:70px;border-radius:14px;border:1px solid #e5e7f0;padding:10px 12px;font:500 15px var(--font-raleway)" placeholder="Or write your own"></textarea>
      <div class="row2" style="margin-top:8px"><button class="ghost dark" id="pvSend">Send</button></div><p class="msg" id="pvM"></p></div>
    <div class="pvCard"><h4>Get the same daily reminders</h4><p class="fine">A short nudge each day to check in on them, by text or email.</p><button class="ghost dark" id="pvRem" style="margin-top:10px">${IC.bell}Set up reminders</button></div>
    ${plan.length ? `<div class="pvCard"><h4>Their plan</h4><div class="pvDays">${plan.slice(Math.max(0, ti - 3), Math.max(0, ti - 3) + 10).map(x => `<div><em>${esc(fmtDate(x.d, {month:'short', day:'numeric'}))}</em><span>${esc(x.s)}${x.n ? `<br><i style="color:#737373">${esc(x.n)}</i>` : ''}</span>${x.st ? `<span class="st ${esc(x.st)}">${esc(lab[x.st])}</span>` : '<span></span>'}</div>`).join('')}</div></div>` : ''}
    <div class="pvCard"><h4>Support for you, too</h4><ul class="steps"><li>Celebrate the wins. Don't track every move.</li><li>If they slip: stay calm, no shame. Ask what they need.</li><li>Look after yourself: <a href="https://al-anon.org" target="_blank" rel="noopener">Al-Anon</a>, <a href="https://www.nar-anon.org" target="_blank" rel="noopener">Nar-Anon</a> and <a href="https://smartrecovery.org/family" target="_blank" rel="noopener">SMART Family & Friends</a> are for people who love someone in recovery.</li></ul></div>
    <p class="fine">Updated ${esc(new Date(snap.updated).toLocaleString('en-US', {month:'short', day:'numeric', hour:'numeric', minute:'2-digit'}))}.</p>
    <div class="row2" style="margin-top:14px"><button class="ghost" id="pvOwn">Use Day Won for myself</button><button class="ghost warn" id="pvLeave">Leave their journey</button></div>`;
  pv.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { pv.querySelector('#pvMsg').value = b.dataset.q; });
  pv.querySelector('#pvSend').onclick = async () => { const m = pv.querySelector('#pvM'), t = pv.querySelector('#pvMsg').value.trim(); if (!t) return;
    try { await shareApi({op:'msg', id, data: await boxUp(key, {t, ts:Date.now()})}); pv.querySelector('#pvMsg').value = ''; m.className = 'msg ok'; m.textContent = 'Sent. They\'ll see it next time they open Day Won.'; } catch (e) { m.className = 'msg'; m.textContent = e.message; } };
  pv.querySelector('#pvRem').onclick = () => reminderDlg('partner');
  pv.querySelector('#pvOwn').onclick = () => { closePartner(); openOnb(); };
  pv.querySelector('#pvLeave').onclick = () => { store.set('grounded.partners', JSON.stringify(joined().filter(x => x.id !== id))); closePartner(); openOnb(); toast('You left their journey.'); };
}

/* ============ get the app: install on phones, browser extension on computers ============ */
let installEvt = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
function appDlg(){
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), android = /Android/.test(navigator.userAgent);
  dialog(`<div class="k">Get the app</div><h3>Day Won on your home screen</h3>
    ${installEvt ? `<button class="ghost dark" data-inst style="margin:8px 0 4px">Install Day Won</button>` : ''}
    <b style="display:block;margin-top:12px">${ios ? 'On this iPhone' : 'iPhone'}</b><ol class="steps"><li>Open daywon.space in Safari.</li><li>Tap the Share button (the square with an arrow).</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol>
    <b style="display:block">${android ? 'On this Android' : 'Android'}</b><ol class="steps"><li>Open daywon.space in Chrome.</li><li>Tap the ⋮ menu.</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li></ol>
    <b style="display:block">Computer</b><ol class="steps"><li>In Chrome or Edge, click the install icon at the right of the address bar.</li><li>Or add the Day Won browser extension for Chrome, Edge, Firefox, Safari, Opera or Brave: your day count, an urge timer, daily reminders and a website blocker (betting, banking, food delivery and more), one click away.</li></ol>
    <button class="link" data-x>Close</button>`, c => {
    c.querySelector('[data-inst]')?.addEventListener('click', async () => { installEvt.prompt(); await installEvt.userChoice.catch(() => {}); installEvt = null; closeDlg(); });
    c.querySelector('[data-x]').onclick = closeDlg; });
}

/* ============ app screens (APPMODE) ============ */
const SCR = {about:'help', s1:'home', home:'home', s2:'story', s3:'plan', s4:'chips', facts:'chips', tips:'tips', s5:'me', me:'me', help:'help'};
function screen(id){
  const sc = SCR[id] || 'home'; document.documentElement.dataset.scr = sc;
  $$('#tabbar [data-go]').forEach(b => { const on = SCR[b.dataset.go] === sc; b.classList.toggle('on', on); b.setAttribute('aria-current', on ? 'page' : 'false'); });
  window.scrollTo(0, 0); if (sc === 'home') renderHome(); observeReveals(); calmCheck();
  if (id === 'about') requestAnimationFrame(() => { const a = $('#about'); if (!a) return; let y = 0; for (let n = a; n; n = n.offsetParent) y += n.offsetTop; window.scrollTo(0, y - $('header').offsetHeight - 16); a.classList.add('on'); });
}
const WD = ['S','M','T','W','T','F','S'];
function renderHome(){
  const el = $('#home'); if (!el || !APPMODE) return;
  const p = S.profile, hello = new Date().getHours() < 12 ? T('home.morning', 'Good morning') : new Date().getHours() < 18 ? T('home.afternoon', 'Good afternoon') : T('home.evening', 'Good evening');
  const head = `<div class="hmTop"><span class="k">${esc(fmtDate(today(), {weekday:'long', month:'long', day:'numeric'}))}</span><h2>${esc(hello)}${p?.nick ? ', ' + esc(p.nick) : ''}.</h2></div>`;
  if (!p) {
    el.innerHTML = `${head}<div class="card hmHero"><div class="coinBig"><b>1</b><span>DAY</span></div>
      <h3>${Th('home.start.title', 'Your day count starts here.')}</h3><p class="fine">${Th('home.start.text', 'Answer a few questions and get your plan: meetings and helplines near you, one step a day, and a chip for every sober day.')}</p>
      <button class="cta wide" id="hmStart">${Th('home.start.btn', 'Build my plan')}<span class="orb">${IC.chev}</span></button><p class="fine center">${Th('home.start.time', 'Takes 3–5 minutes. Nothing leaves this phone.')}</p></div>
      ${quickHtml()}`;
    el.querySelector('#hmStart').onclick = () => S.user ? go('s2') : openOnb();
    bindQuick(el); return;
  }
  const st = stats(), t = diff(p.start, today()), L = st.len, dayNo = Math.min(Math.max(t + 1, 1), L);
  const pl = buildPlan(p), step = pl[Math.min(Math.max(t, 0), L - 1)];
  const ask = (t - 1 >= 0 && t - 1 < L && !S.log[t-1]?.status) ? t - 1 : (t >= 0 && t < L && !S.log[t]?.status) ? t : null;
  const week = Array.from({length:7}, (_, k) => { const d = addDays(today(), k - 6), i = diff(p.start, d), s = i >= 0 ? S.log[i]?.status : '';
    return `<div class="wd ${s === 'sober' ? 'ok' : s ? 'no' : ''} ${k === 6 ? 'now' : ''}"><i>${s === 'sober' ? '✓' : s ? '·' : ''}</i><span>${WD[parse(d).getDay()]}</span></div>`; }).join('');
  const nx = MILES.find(m => m[0] > st.streak), prev = [...MILES].reverse().find(m => m[0] <= st.streak), from = prev ? prev[0] : 0;
  const pct = nx ? Math.round((st.streak - from) / (nx[0] - from) * 100) : 100, nxi = nx ? MILES.indexOf(nx) : -1;
  const c = p.hours ? calc(p) : null, hoursBack = c ? Math.round(st.chips * c.hrs * c.perWeek / 7) : 0, f = factFor(dayNo);
  el.innerHTML = `${head}
    <div class="card hmHero"><div class="coinBig"><b>${esc(st.streak)}</b><span>${st.streak === 1 ? 'DAY' : 'DAYS'}</span></div>
      <p class="hmSub">${esc(Tf('home.sub', 'sober in a row · Day {day} of {len}', {day: dayNo, len: L}))}</p><div class="week">${week}</div></div>
    <div class="card hmCheck">${ask !== null ? `<h3>${ask === t ? Th('home.ask.today', 'Sober so far today?') : Th('home.ask.yesterday', 'Were you sober yesterday?')}</h3>
      <div class="row2"><button class="cta wide" data-y>${Th('home.yes', 'Yes')}<span class="orb">${IC.chev}</span></button><button class="ghost wide" data-n>${Th('home.no', 'No, I slipped')}</button></div>`
      : `<h3>✓ ${Th('home.done', "You're checked in for today.")}</h3><p class="fine">${Th('home.done.sub', 'Come back tomorrow for your next chip. One day at a time.')}</p>`}</div>
    ${step ? `<div class="card hmStep"><span class="k">${Th('home.step', "Today's step")}</span><p>${esc(step.step)}</p><button class="ghost" data-go="s3">${Th('home.plan', 'Open my plan')}</button></div>` : ''}
    ${quickHtml()}
    ${nx ? `<div class="card hmNext"><div class="row2" style="justify-content:space-between"><b>${esc(T(`mile.${nxi}.t`, nx[3]))}</b><span class="fine">${esc(Tf('home.next.left', '{n} to go', {n: (nx[0] - st.streak) + ' ' + (nx[0] - st.streak === 1 ? 'day' : 'days')}))}</span></div>
      <div class="bar"><i style="width:${pct}%"></i></div><p class="fine">${esc(T(`mile.${nxi}.d`, nx[4]))}</p></div>` : ''}
    <div class="hmStats"><div><b>${esc(st.chips)}</b><span>${Th('home.stat.chips', 'Chips')}</span></div><div><b>${esc(st.money)}</b><span>${Th('home.stat.kept', 'Kept')}</span></div><div><b>${esc(hoursBack)}<small>h</small></b><span>${Th('home.stat.time', 'Time back')}</span></div></div>
    <div class="card hmFact"><span class="k">${f.k === 'stat' ? 'Real statistic' : 'Did you know'}</span><p>${esc(f.t)}</p><small>${esc(f.s)}</small></div>`;
  el.querySelector('[data-y]')?.addEventListener('click', () => { haptic('HEAVY'); S.log[ask] = {...(S.log[ask]||{}), status:'sober'}; S.meta.checkin = today(); save(); selDay = ask; renderAll(); earn(ask + 1); });
  el.querySelector('[data-n]')?.addEventListener('click', () => { haptic('LIGHT'); startOver(ask, 'slip'); });
  bindQuick(el);
}
const quickHtml = () => `<div class="hmQuick"><button data-q="timer">${IC.bell}<span>${Th('home.q.timer', 'Urge timer')}</span></button><button data-q="halt">${IC.users}<span>${Th('home.q.halt', 'HALT check')}</span></button>
  <a class="sos" href="tel:988">${IC.phone}<span>${Th('home.q.call', 'Call 988')}</span></a><button data-q="tips">${IC.edit}<span>${Th('home.q.tips', 'Tips')}</span></button></div>`;
function bindQuick(el){ el.querySelector('[data-q=timer]').onclick = () => urgeTimer(); el.querySelector('[data-q=halt]').onclick = haltDlg; el.querySelector('[data-q=tips]').onclick = () => go('tips'); }

/* Me: settings that live in a menu in the app */
const LREM = () => { try { return {on:false, time:'09:00', ...JSON.parse(store.get('daywon.lrem') || '{}')}; } catch { return {on:false, time:'09:00'}; } };
async function setLocalReminder(on, time){
  const ln = Cap('LocalNotifications'); if (!ln) return false;
  try { await ln.cancel({notifications:[{id:1}]}); } catch {}
  if (on) {
    const perm = await ln.requestPermissions().catch(() => ({display:'denied'}));
    if (perm.display !== 'granted') { toast(T('me.remind.denied', 'Notifications are off for Day Won. Turn them on in your phone settings.')); on = false; }
    else { const [h, m] = time.split(':').map(Number);
      await ln.schedule({notifications:[{id:1, title:'Day Won', body:T('me.remind.body', "Don't forget to check your plan today, even if you had a slip."), schedule:{on:{hour:h, minute:m}}}]}); }
  }
  store.set('daywon.lrem', JSON.stringify({on, time})); return on;
}
function renderMe(){
  const el = $('#meExtra'); if (!el || !APPMODE) return;
  const r = LREM();
  el.innerHTML = `<div class="card meList">
    ${NATIVE ? `<div class="meRow"><span>${Th('me.remind', 'Daily reminder on this phone')}</span><label class="sw"><input type="checkbox" id="lrOn" ${r.on ? 'checked' : ''}><i></i></label></div>
      <div class="meRow" ${r.on ? '' : 'hidden'} id="lrRow"><span>${Th('me.remind.time', 'Remind me at')}</span><input type="time" id="lrTime" value="${esc(r.time)}"></div>` : ''}
    ${NATIVE ? `<button class="meRow" type="button" data-me="block"><span>${Th('me.block', 'Block apps')}</span>${IC.chev}</button>
      <button class="meRow" type="button" data-me="places"><span>${Th('me.places', 'Place alerts')}</span>${IC.chev}</button>` : ''}
    <button class="meRow" type="button" data-me="answers"><span>${Th('me.answers', 'Edit my answers')}</span>${IC.chev}</button>
    <button class="meRow" type="button" data-me="lang"><span>${Th('me.lang', 'Language')}</span>${IC.chev}</button>
    ${NATIVE ? '' : `<button class="meRow" type="button" data-me="app"><span>${Th('me.app', 'Get the app')}</span>${IC.chev}</button>`}
    <button class="meRow red" type="button" data-go="help"><span>${Th('me.help', 'Get help now')}</span>${IC.chev}</button>
    <button class="meRow" type="button" data-go="about"><span>${Th('me.about', 'About: privacy, terms, socials')}</span>${IC.chev}</button></div>`;
  el.querySelector('[data-me=answers]').onclick = () => S.profile || S.user ? go('s2') : openOnb();
  el.querySelector('[data-me=lang]').onclick = langDlg;
  el.querySelector('[data-me=app]')?.addEventListener('click', appDlg);
  el.querySelector('[data-me=block]')?.addEventListener('click', blockDlg);
  el.querySelector('[data-me=places]')?.addEventListener('click', placesDlg);
  const on = el.querySelector('#lrOn'), tm = el.querySelector('#lrTime');
  if (on) { on.onchange = async () => { const ok = await setLocalReminder(on.checked, tm.value || '09:00'); on.checked = ok; el.querySelector('#lrRow').hidden = !ok; if (ok) toast(T('me.remind.on', 'Reminder set. One a day.')); };
    tm.onchange = () => setLocalReminder(true, tm.value || '09:00'); }
}


/* ============ phone app: block apps, place alerts ============ */
// Day Won's own native pieces. Older app versions don't have them: then the guide is shown instead.
const nat = (pl, m, o = {}) => { const p = Cap(pl); if (p && typeof p[m] === 'function') return p[m](o); const c = window.Capacitor;
  return c?.nativePromise ? c.nativePromise(pl, m, o) : Promise.reject(new Error('unavailable')); };
const BGROUP = [['bank','Banking & money'],['bet','Betting & casino'],['delivery','Food delivery'],['dating','Dating & adult'],['social','Social media'],['shop','Shopping'],['game','Games'],['other','Other apps']];
const sugGroups = p => { const g = new Set(['bank']); if (!p) return g; if (has(p,'gambling')) g.add('bet'); if (has(p,'food')) g.add('delivery'); if (has(p,'sex')) g.add('dating'); if (has(p,'gaming')) g.add('game'); if (p.spend) g.add('shop'); return g; };
const notAvail = () => toast(T('block.na', 'Update the Day Won app to use this.'));

async function blockDlg(){
  let st; try { st = await nat('Blocker', 'status'); } catch { return notAvail(); }
  if (st.platform === 'ios') return blockDlgIos(st);
  let apps = []; try { apps = (await nat('Blocker', 'listApps')).apps || []; } catch {}
  const on = new Set(st.blocked || []), sug = sugGroups(S.profile);
  const groups = BGROUP.map(([g, l]) => [g, l, apps.filter(a => a.group === g)]).filter(x => x[2].length);
  dialog(`<div class="k">${Th('block.k', 'Block apps')}</div><h3>${Th('block.title', 'Pick apps to block')}</h3>
    <p>${Th('block.lead', 'When you open one of these, Day Won closes it and brings you back here. Banking and payment apps are first, because money is often the way in.')}</p>
    <div class="blkList">${groups.map(([g, l, list]) => `<details class="blkG" ${sug.has(g) ? 'open' : ''}><summary><b>${esc(T('block.g.' + g, l))}</b><span>${list.filter(a => on.has(a.id)).length || ''}</span><button type="button" class="blkAll" data-all="${g}">${Th('block.all', 'All')}</button></summary>
      ${list.map(a => `<label class="blkA"><input type="checkbox" value="${esc(a.id)}" data-g="${g}" ${on.has(a.id) ? 'checked' : ''}><span>${esc(a.name)}</span></label>`).join('')}</details>`).join('') || `<p class="fine">${Th('block.none', 'No apps found.')}</p>`}</div>
    <button class="cta" data-save>${Th('block.save', 'Save')}<span class="orb">${IC.lock}</span></button>
    <button class="ghost" data-x style="margin-top:8px;width:100%">${Th('block.cancel', 'Cancel')}</button>`, c => {
    c.querySelectorAll('[data-all]').forEach(b => b.onclick = e => { e.preventDefault(); const bx = [...c.querySelectorAll(`input[data-g="${b.dataset.all}"]`)], v = !bx.every(x => x.checked); bx.forEach(x => x.checked = v); b.closest('details').open = true; });
    c.querySelector('[data-x]').onclick = closeDlg;
    c.querySelector('[data-save]').onclick = async () => {
      const list = [...c.querySelectorAll('.blkA input:checked')].map(x => x.value);
      try { await nat('Blocker', 'setBlocked', {apps:list}); } catch { return notAvail(); }
      haptic();
      if (list.length && !st.enabled) return blockTurnOn();
      closeDlg(); toast(list.length ? Tf('block.done', '{n} apps blocked.', {n:list.length}) : T('block.off', 'No apps blocked.'));
    };
  });
}
function blockTurnOn(){
  dialog(`<div class="k">${Th('block.k', 'Block apps')}</div><h3>${Th('block.on.title', 'One last step')}</h3>
    <p>${Th('block.on.lead', 'Android needs you to switch on "Day Won app blocker" in Accessibility settings.')}</p>
    <p class="fine">${Th('block.on.why', 'Day Won uses it only to see which app is opening, so it can close the ones you picked. It does not read your screen, type for you, or send anything anywhere. You can switch it off any time.')}</p>
    <button class="cta" data-ok>${Th('block.on.go', 'Open settings')}<span class="orb">${IC.chev}</span></button><button class="ghost" data-x style="margin-top:8px;width:100%">${Th('block.on.later', 'Not now')}</button>`, c => {
    c.querySelector('[data-x]').onclick = closeDlg;
    c.querySelector('[data-ok]').onclick = () => { closeDlg(); nat('Blocker', 'openSettings').catch(() => {}); toast(T('block.on.toast', 'Tap Day Won app blocker, switch it on, then come back.')); };
  });
}
function blockDlgIos(st){
  dialog(`<div class="k">${Th('block.k', 'Block apps')}</div><h3>${Th('block.title', 'Pick apps to block')}</h3>
    <p>${Th('block.ios.lead', "Pick apps or whole groups. iPhone will cover them with a blocked screen. Apple keeps the list private: Day Won never sees which apps you picked.")}</p>
    <p class="fine">${Th('block.ios.tip', 'Tip: banking and payment apps are in Productivity & Finance. Food delivery is in Shopping & Food. You can also pick single apps.')}</p>
    ${st.count ? `<p><b>${esc(Tf('block.ios.count', '{n} picked.', {n:st.count}))}</b></p>` : ''}
    <button class="cta" data-pick>${st.count ? Th('block.ios.change', 'Change apps') : Th('block.ios.pick', 'Choose apps')}<span class="orb">${IC.lock}</span></button>
    ${st.count ? `<button class="ghost" data-clear style="margin-top:8px;width:100%">${Th('block.ios.clear', 'Stop blocking')}</button>` : ''}`, c => {
    c.querySelector('[data-pick]').onclick = async () => { closeDlg();
      try { const r = await nat('Blocker', 'pick'); if (r.changed) { haptic(); toast(r.count ? Tf('block.ios.done', 'Blocking {n} picked.', {n:r.count}) : T('block.off', 'No apps blocked.')); } }
      catch (e) { toast(e?.code === 'denied' ? T('block.ios.denied', "Screen Time permission is needed to block apps. If you didn't see a request, this version can't block apps yet.") : T('block.na', 'Update the Day Won app to use this.')); } };
    c.querySelector('[data-clear]')?.addEventListener('click', async () => { await nat('Blocker', 'clear').catch(() => {}); closeDlg(); toast(T('block.off', 'No apps blocked.')); });
  });
}
function blockedNow(name){
  dialog(`<div class="k">${Th('blocked.k', 'Blocked')}</div><h3>${esc(Tf('blocked.title', 'You chose to block {app}.', {app:name}))}</h3>
    <p>${Th('blocked.lead', 'That was you looking out for you. The urge will pass. Give it 15 minutes.')}</p>
    <button class="cta" data-t>${Th('blocked.timer', 'Start a 15-minute timer')}<span class="orb">${IC.bell}</span></button><button class="ghost" data-x style="margin-top:8px;width:100%">${Th('blocked.ok', "I'm okay")}</button>`, c => {
    c.querySelector('[data-t]').onclick = () => { closeDlg(); urgeTimer(); }; c.querySelector('[data-x]').onclick = closeDlg; });
}
const checkBlocked = () => NATIVE && nat('Blocker', 'takeBlocked').then(r => r?.app && blockedNow(r.app)).catch(() => {});

const PCATS = [['bar','Bars and pubs'],['club','Nightclubs'],['liquor','Liquor stores'],['casino','Casinos and betting shops'],['strip','Strip clubs'],['adult','Adult stores'],['cannabis','Cannabis stores'],['smoke','Smoke and vape shops'],['fastfood','Fast food']];
const PCAT_FOR = {alcohol:['bar','club','liquor'], gambling:['casino'], sex:['strip','adult'], cannabis:['cannabis'], nicotine:['smoke'], food:['fastfood'], cocaine:['bar','club'], meth:['club'], benzos:['bar','liquor']};
const PAL = () => { try { return {on:false, cats:null, contacts:[], ...JSON.parse(store.get('daywon.places') || '{}')}; } catch { return {on:false, cats:null, contacts:[]}; } };
const savePal = v => store.set('daywon.places', JSON.stringify(v));
const mask = to => to.includes('@') ? to[0] + '…@' + to.split('@')[1] : '…' + to.replace(/\D/g, '').slice(-4);
const alertApi = async body => { const r = await fetch(API + '/api/nearby', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)});
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Something went wrong.'); return j; };

async function placesDlg(){
  let st; try { st = await nat('Places', 'status'); } catch { return notAvail(); }
  const pal = PAL(), p = S.profile;
  const cats = new Set(pal.cats || (p ? p.addictions.flatMap(a => PCAT_FOR[a] || []) : []));
  const draw = () => dialog(`<div class="k">${Th('places.k', 'Place alerts')}</div><h3>${Th('places.title', 'A heads-up near risky places')}</h3>
    <p>${Th('places.lead', 'When you get within about 50 yards of a place on your list, Day Won reminds you to pause. It can also text or email you, and your partner.')}</p>
    <div class="pcats">${PCATS.map(([k, l]) => `<label class="blkA"><input type="checkbox" value="${k}" ${cats.has(k) ? 'checked' : ''}><span>${esc(T('places.c.' + k, l))}</span></label>`).join('')}</div>
    <h5 class="pH">${Th('places.who', 'Who gets a text or email')}</h5>
    ${pal.contacts.map((x, i) => `<div class="pRow"><span>${x.who === 'partner' ? Th('places.partner', 'Partner') : Th('places.me', 'Me')} · ${esc(x.label)}</span><button type="button" class="ghost" data-rm="${i}">${IC.trash}</button></div>`).join('') || `<p class="fine">${Th('places.nobody', 'Nobody yet. The reminder still shows on this phone.')}</p>`}
    ${pal.contacts.length < 5 ? `<div class="pAdd" id="pAdd"><div class="tabs"><button type="button" data-who="partner" class="on">${Th('places.partner', 'Partner')}</button><button type="button" data-who="self">${Th('places.me', 'Me')}</button></div>
      <input id="pTo" inputmode="email" autocomplete="off" placeholder="${esc(T('places.to', 'Mobile number or email'))}">
      <input id="pName" maxlength="24" autocomplete="given-name" placeholder="${esc(T('places.name', 'Your first name'))}">
      <div id="pCodeRow" hidden><input id="pCode" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="${esc(T('places.code', '6-digit code'))}"></div>
      <button type="button" class="ghost" id="pSend" style="width:100%">${Th('places.send', 'Send code')}</button><p class="fine" id="pMsg"></p></div>` : ''}
    <p class="fine">${Th('places.privacy', 'Your exact location stays on your phone. To look up places, Day Won only sends a rough area (about 1 km) and doesn\'t keep it. Texts and emails never say where you are. This works even when the app is closed, so your phone will ask to use location all the time.')}</p>
    <button class="cta" data-on>${st.on ? Th('places.save', 'Save') : Th('places.start', 'Turn on')}<span class="orb">${IC.bell}</span></button>
    ${st.on ? `<button class="ghost" data-off style="margin-top:8px;width:100%">${Th('places.stop', 'Turn off')}</button>` : ''}`, bind);
  let who = 'partner';
  const pick = c => { cats.clear(); c.querySelectorAll('.pcats input:checked').forEach(x => cats.add(x.value)); };
  const bind = c => {
    c.querySelectorAll('.pcats input').forEach(x => x.onchange = () => pick(c));
    c.querySelectorAll('[data-rm]').forEach(b => b.onclick = async () => { const [x] = pal.contacts.splice(+b.dataset.rm, 1); savePal(pal);
      alertApi({op:'remove', token:x.token}).catch(() => {}); if (st.on) nat('Places', 'configure', {cats:[...cats], tokens:pal.contacts.map(y => y.token)}).catch(() => {}); draw(); });
    c.querySelectorAll('[data-who]').forEach(b => b.onclick = () => { who = b.dataset.who; c.querySelectorAll('[data-who]').forEach(y => y.classList.toggle('on', y === b)); c.querySelector('#pName').hidden = who !== 'partner'; });
    const send = c.querySelector('#pSend'), msg = c.querySelector('#pMsg');
    if (send) send.onclick = async () => {
      const to = c.querySelector('#pTo').value.trim(), codeRow = c.querySelector('#pCodeRow'); msg.textContent = '';
      try {
        send.disabled = true;
        if (codeRow.hidden) { await alertApi({op:'start', to, who, name:c.querySelector('#pName').value.trim()}); codeRow.hidden = false; c.querySelector('#pCode').focus();
          send.textContent = T('places.confirm', 'Confirm code'); msg.textContent = who === 'partner' ? T('places.sent.partner', 'Code sent to your partner. Ask them to tell you the code if they agree.') : T('places.sent', 'Code sent.'); }
        else { const j = await alertApi({op:'verify', to, code:c.querySelector('#pCode').value.trim()}); pick(c);
          pal.contacts.push({who:j.who, token:j.token, label:mask(to)}); savePal(pal); haptic();
          if (st.on) await nat('Places', 'configure', {cats:[...cats], tokens:pal.contacts.map(y => y.token)}).catch(() => {}); draw(); toast(T('places.added', 'Added.')); }
      } catch (e) { msg.textContent = e.message; } finally { send.disabled = false; }
    };
    c.querySelector('[data-off]')?.addEventListener('click', async () => { await nat('Places', 'disable').catch(() => {}); savePal({...pal, on:false}); closeDlg(); toast(T('places.offed', 'Place alerts are off.')); });
    c.querySelector('[data-on]').onclick = async () => { pick(c);
      if (!cats.size) return toast(T('places.pick', 'Pick at least one kind of place.'));
      savePal({...pal, cats:[...cats]}); closeDlg(); toast(T('places.wait', 'Finding places near you…'));
      try { await Cap('LocalNotifications')?.requestPermissions(); } catch {}
      try { const r = await nat('Places', 'enable', {cats:[...cats], tokens:pal.contacts.map(y => y.token)}); savePal({...PAL(), on:true}); haptic();
        toast(r.background ? Tf('places.on', 'On. Watching {n} places near you.', {n:r.count}) : T('places.fg', 'On, but only while Day Won is open. To get alerts any time, set location for Day Won to "Allow all the time" (Android) or "Always" (iPhone).'), 7000); }
      catch (e) { toast(e?.code === 'denied' ? T('places.denied', 'Location is off for Day Won. Turn it on in your phone settings to use place alerts.') : (e?.message || T('places.err', 'Something went wrong. Try again.')), 6000); }
    };
  };
  draw();
}

/* native app: Android back button, refresh when reopened */
if (NATIVE) {
  $$('a[href="/privacy.html"],a[href="/terms.html"]').forEach(a => { a.href = SITE + a.getAttribute('href'); a.target = '_blank'; a.rel = 'noopener'; });
  Cap('App')?.addListener('backButton', () => {
    if ($('#dlg').classList.contains('on')) return closeDlg();
    if ($('#chipModal').classList.contains('on')) return closeModal();
    if (!$('#topMenu').hidden) return $('#menuBtn').click();
    if (document.documentElement.dataset.scr !== 'home' && !onbOpen()) return go('home');
    Cap('App')?.minimizeApp?.();
  });
  Cap('App')?.addListener('appStateChange', st => { if (st.isActive) { if (S.profile) renderAll(); checkBlocked(); } });
  setTimeout(checkBlocked, 600);
  try { Cap('StatusBar')?.setStyle({style:'LIGHT'}); } catch {}
  try { Cap('SplashScreen')?.hide(); } catch {}
}

/* ============ footer ============ */
function renderFooter(){
  const words = T('help.marquee', 'Less noise\nDay won\nOne day at a time\nEarn your chip').split('\n').map(w => w.trim()).filter(Boolean);
  const seq = words.map(w=>`<span>${esc(w)}</span>`).join('');
  $('#track').innerHTML = seq + seq;
  const p = S.profile, C = p ? C_(p) : COUNTRIES.US;
  const lines = [{n:C.crisis.n,p:C.crisis.p,u:C.crisis.u,d:C.crisis.d},{n:'Emergency',p:C.emergency,d:'Medical emergency or overdose'},...C.lines.slice(0,1).map(l=>({n:l.n,p:l.p,u:l.u,d:l.d}))];
  $('#helpLines').innerHTML = lines.map(l => { const inner = `<span><b>${esc(l.n)}${l.p?' · '+esc(l.p):''}</b><small>${esc(l.d||'')}</small></span><span class="orb">${l.u?IC.arrow:IC.phone}</span>`;
    return l.u ? `<a class="helpLine" href="${esc(l.u)}" target="_blank" rel="noopener">${inner}</a>` : `<div class="helpLine">${inner}</div>`; }).join('') +
    `<p style="font:11px var(--font-mono);color:rgba(255,255,255,.4);margin:6px 0 0">${p?'Numbers for '+esc(C.name)+'.':'US numbers shown. Your plan switches them to your country.'}</p>`;

  const platform = u => /instagram\.com/.test(u) ? 'instagram' : /tiktok\.com/.test(u) ? 'tiktok' : /youtube\.com/.test(u) ? 'youtube' : /threads\.(net|com)/.test(u) ? 'threads' : /(\/\/|\.)(x|twitter)\.com/.test(u) ? 'x' : /facebook\.com/.test(u) ? 'facebook' : /linktr\.ee/.test(u) ? 'linktree' : 'link';
  const handle = u => { try { const seg = new URL(u).pathname.split('/').filter(Boolean)[0]; return seg ? '@' + seg.replace(/^@/, '') : new URL(u).hostname; } catch { return u; } };
  const legal = u => NATIVE ? SITE + u : u, ext = NATIVE ? ' target="_blank" rel="noopener"' : '';
  const follow = (Array.isArray(CFG.follow) ? CFG.follow : []).filter(u => /^https:\/\//.test(u));
  const about = `<div class="reveal fabout" id="about"><h5>${Th('about.title', 'About')}</h5><ul>
    <li><a href="${legal('/privacy.html')}"${ext}>${Th('about.privacy', 'Privacy')}${IC.arrow}</a></li>
    <li><a href="${legal('/terms.html')}"${ext}>${Th('about.terms', 'Terms')}${IC.arrow}</a></li></ul>
    <div class="socials" aria-label="${esc(T('about.socials', 'Follow Day Won'))}">${SOCIALS.map(([k, n]) => { const u = CFG.socials?.[k];
      return u ? `<a class="soc" href="${esc(u)}" target="_blank" rel="noopener" aria-label="${n}" title="${n}">${SOC[k]}</a>` : `<span class="soc off" role="img" aria-label="${n}: coming soon" title="${n}: coming soon">${SOC[k]}</span>`; }).join('')}</div>
    ${follow.length ? `<details class="follow"><summary>${Th('about.follow', 'Accounts to follow for daily sobriety content')}</summary><ul>${follow.map(u => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${SOC[platform(u)]}<span>${esc(handle(u))}</span></a></li>`).join('')}</ul>
      <p class="fine">${Th('about.follow.note', 'Independent accounts, not run by Day Won.')}</p></details>` : ''}</div>`;
  const cols = [['Your plan',[['Your story','#story','s2'],['30 days','#plan','s3'],['Chips','#chips','s4'],['Tips and tricks','#tips','tips'],['Save your plan','#save','s5'],['Get the app','#app','app'],['Change colors','#colors','colors'],['Get help now','#help','help']]],
    ['Meetings',[['Alcoholics Anonymous','https://www.aa.org/find-aa'],['Narcotics Anonymous','https://www.na.org/meetingsearch/'],['Cocaine Anonymous','https://ca.org/meetings/'],['Overeaters Anonymous','https://oa.org/find-a-meeting/'],['SMART Recovery','https://meetings.smartrecovery.org']]],
    ['Find help',[['Find A Helpline','https://findahelpline.com'],['FindTreatment.gov (US)','https://findtreatment.gov'],['Al-Anon (families)','https://al-anon.org'],['Gamblers Anonymous','https://www.gamblersanonymous.org']]]];
  $('#fcols').innerHTML = about + cols.map(([h,ls],i)=>`<div class="reveal" data-d="${(i+1)*.08}"><h5>${h}</h5><ul>${ls.map(([l,u,g])=>`<li><a href="${u}" ${g?`data-go="${g}"`:'target="_blank" rel="noopener"'}>${l}${IC.arrow}</a></li>`).join('')}</ul></div>`).join('');
  observeReveals();
}

/* ============ drawer / theme ============ */
const theme = () => THEMES.find(t=>t.id===S.theme) || THEMES[0];
function renderThemes(){ $('#themes').innerHTML = THEMES.map(t=>`<button class="theme ${t.id===S.theme?'on':''}" data-id="${t.id}"><b>${t.name}<i style="background:${t.p}"></i></b><p>${t.d}</p></button>`).join('');
  $$('.theme').forEach(b=>b.onclick=()=>setTheme(b.dataset.id)); }
function setTheme(id, persist=true){ if (id === S.theme && scene) return; S.theme = id; store.set('grounded.theme', id); if (persist) save(); renderThemes(); applyBg(true); rebuildScene(); miniViewer?.set('24','HOURS',theme().b); }
const openDrawer = () => { $('#drawer').classList.add('on'); $('#scrim').classList.add('on'); };
const closeDrawer = () => { $('#drawer').classList.remove('on'); $('#scrim').classList.remove('on'); };
$('#openDrawer').onclick = openDrawer; $('#closeDrawer').onclick = closeDrawer; $('#scrim').onclick = closeDrawer;
$('#resetTheme').onclick = () => setTheme('roseGold');

/* ============ render all ============ */
function renderAll(){ applyText(); renderHome(); renderMe(); renderAuth(); renderQuiz(); renderPlan(); renderChips(); renderCalc(); renderSos(); renderTips(); renderFacts(); renderFooter(); observeReveals(); syncChips(); calmCheck(); }

/* which chips float: visitors see the milestone set; signed-in people see a starter chip plus one per sober day */
function chipSpecs(){
  if (S.user || (S.guest && S.profile)) {
    const max = Math.max(0, CFG.userMaxChips), att = (S.history||[]).length, earned = stats().chips;
    // one chip per sober day up to the max (30), then only the milestone chips get added: 30, 60, 90 days, 6 and 9 months, 1, 2, 5, 10+ years
    const TH = [1,0,30,60,90,180,270,365,730,1825,3650];
    const ms = CHIP_FACES.map((f,i) => ({f,i})).filter(({i}) => i === 1 || (i >= 2 && earned >= TH[i]));
    const days = Math.min(earned, max);
    return [...ms.map(({f,i}) => ({key:`u${att}-m${i}`, label:f[0], sub:f[1]})), ...Array.from({length:days}, (_,k) => ({key:`u${att}-${k+1}`, label:String(k+1), sub:k===0?'DAY':'DAYS'}))];
  }
  return CHIP_FACES.slice(0, Math.max(0, Math.min(11, CFG.visitorChips))).map(([l,u],i) => ({key:'m'+i, label:l, sub:u}));
}
function syncChips(){ try { scene?.setChips(chipSpecs()); } catch {} $('#stage').classList.toggle('off', !CFG.enabled); }

/* hide the chips while someone is typing or filling in the questions */
let quizInView = false;
function calmCheck(){
  const a = document.activeElement, typing = !!(a && a.matches?.('input,textarea,select') && a.closest('#quiz,#auth,#dlg'));
  const calm = (CFG.hideWhileTyping && typing) || $('#today').classList.contains('on') || $('#onb').classList.contains('on');
  control.calm = calm; $('#stage').classList.toggle('calm', calm);
}
addEventListener('focusin', () => setTimeout(calmCheck)); addEventListener('focusout', () => setTimeout(calmCheck));


/* ============ navigation & smooth scroll ============ */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const smooth = (() => {
  let target = scrollY, cur = scrollY, anim = false;
  const max = () => document.documentElement.scrollHeight - innerHeight;
  const tick = () => { cur += (target - cur) * 0.09; if (Math.abs(target - cur) < 0.5) { cur = target; anim = false; } scrollTo(0, cur); if (anim) requestAnimationFrame(tick); };
  const start = () => { if (!anim) { anim = true; cur = scrollY; requestAnimationFrame(tick); } };
  if (!reduce) addEventListener('wheel', e => { if (document.documentElement.classList.contains('locked') || e.ctrlKey || e.target.closest?.('.native,#drawer,.modal,#today,textarea,select')) return; e.preventDefault();
    target = Math.max(0, Math.min(max(), target + e.deltaY * (e.deltaMode === 1 ? 40 : 1))); start(); }, {passive:false});
  addEventListener('scroll', () => { if (!anim) target = cur = scrollY; }, {passive:true});
  return { to(y){ target = Math.max(0, Math.min(max(), y)); if (reduce) scrollTo(0,target); else start(); }, sync(){ target = cur = scrollY; } };
})();
function go(id){ if (onbOpen()) { if (id !== 'help' && id !== 'tips') return; closeOnb(); } if ($('#partner').classList.contains('on') && (id === 'help' || id === 'tips')) closePartner(); if (APPMODE) return screen(id); const el = id === 'help' ? $('#help') : $('#'+id); if (!el) return; if (id === 'about') { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return smooth.to(y - $('header').offsetHeight - 16); } smooth.to(el.getBoundingClientRect().top + scrollY - (id==='s1'?0:10)); }
document.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (!a) return; e.preventDefault();
  if (a.dataset.go === 'app') return appDlg(); if (a.dataset.go === 'colors') return openDrawer(); go(a.dataset.go); });

/* reveals */
const revObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const d = +e.target.dataset.d || 0; e.target.style.transitionDelay = d + 's'; e.target.classList.add('on'); revObs.unobserve(e.target); } }), {threshold:.15});
function observeReveals(){ $$('.reveal:not(.on)').forEach(el => revObs.observe(el)); }

/* ============ scroll → progress & background ============ */
const control = { progress:0, started:false, calm:false };
const mousePos = { x:99, y:99, isDown:false };
addEventListener('pointermove', e => { mousePos.x = (e.clientX/innerWidth)*2-1; mousePos.y = -(e.clientY/innerHeight)*2+1; });
addEventListener('mousedown', () => mousePos.isDown = true);
addEventListener('mouseup', () => mousePos.isDown = false);
let bgStage = -1;
function applyBg(force){ const st = control.progress > 1.55 ? 2 : control.progress > 0.7 ? 1 : 0; if (st === bgStage && !force) return; bgStage = st; $('#bg').style.background = st === 2 ? BG_PINK : st === 1 ? BG_LIME : theme().bg; }
let pQueued = false;
function computeProgress(){ pQueued = false;
  const secs = ['#s1','#s2','#s3','#s4'].map(s=>$(s)); const tops = secs.map(s=>s.offsetTop); tops.push(tops[3] + secs[3].offsetHeight);
  const y = scrollY, vh = innerHeight || 1; let pr = 4 + (y - tops[4]) / vh;
  for (let i=0;i<4;i++) if (y < tops[i+1]) { pr = i + (y - tops[i]) / Math.max(1, tops[i+1]-tops[i]); break; }
  control.progress = Math.max(0, pr); applyBg(); $('header').classList.toggle('scrolled', y > 20);
  let cur = ''; for (const id of ['s2','s3','s4','tips','facts','s5','help']) { const el = id === 'help' ? $('#help') : $('#'+id); if (el && el.getBoundingClientRect().top < innerHeight * .4) cur = id; }
  if (cur === 'facts' || cur === 's5') cur = '';
  $$('header nav a').forEach(a => a.classList.toggle('on', a.dataset.go === cur)); }
const queueP = () => { if (!pQueued) { pQueued = true; requestAnimationFrame(computeProgress); } };
addEventListener('scroll', queueP, {passive:true}); addEventListener('resize', queueP);

/* ============ chip textures ============ */
function chipTexture(label, sub){
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#f4f4f4'; g.fillRect(0,0,512,512);
  g.strokeStyle = '#b9b9b9'; g.lineWidth = 26; g.beginPath(); g.arc(256,256,236,0,7); g.stroke();
  g.lineWidth = 5; g.strokeStyle = '#a5a5a5'; [204,146].forEach(r=>{ g.beginPath(); g.arc(256,256,r,0,7); g.stroke(); });
  g.fillStyle = '#9b9b9b'; g.font = '700 27px Raleway, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const txt = 'ONE DAY AT A TIME  •  ONE DAY AT A TIME  •  '; const n = txt.length;
  for (let i=0;i<n;i++){ const a = i/n*Math.PI*2 - Math.PI/2; g.save(); g.translate(256+Math.cos(a)*176, 256+Math.sin(a)*176); g.rotate(a+Math.PI/2); g.fillText(txt[i],0,0); g.restore(); }
  g.fillStyle = '#868686'; g.font = `700 ${label.length>2?96:126}px Raleway, sans-serif`; g.fillText(label,256,236);
  g.font = '700 32px "JetBrains Mono", monospace'; g.fillText(sub,256,322);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function edgeTexture(){ const c = document.createElement('canvas'); c.width = 512; c.height = 16; const g = c.getContext('2d');
  for (let i=0;i<32;i++){ g.fillStyle = i%2 ? '#f4f4f4' : '#bdbdbd'; g.fillRect(i*16,0,16,16); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

/* ============ palette ============ */
const getDynamicColors = (baseColor) => {
  const hex = baseColor.toLowerCase();
  if (hex === '#e1fc03') return { pastel:new THREE.Color('#FBFFE2'), light:new THREE.Color('#EFFE69'), medium:new THREE.Color('#E1FC03'), deep:new THREE.Color('#B1E200'), glass:new THREE.Color('#DCFF32') };
  if (hex === '#ffc5c2' || hex === '#ffa19e') return { pastel:new THREE.Color('#FFF5F4'), light:new THREE.Color('#FFECEB'), medium:new THREE.Color('#FFA6B3'), deep:new THREE.Color('#FF4D6D'), glass:new THREE.Color('#FFA6B3') };
  if (hex === '#96e5ff') return { pastel:new THREE.Color('#F0F9FF'), light:new THREE.Color('#C9F1FF'), medium:new THREE.Color('#96E5FF'), deep:new THREE.Color('#2BA5FF'), glass:new THREE.Color('#98E4FF') };
  if (hex === '#2f69ff') return { pastel:new THREE.Color('#ECEFFF'), light:new THREE.Color('#A8C1FF'), medium:new THREE.Color('#2F69FF'), deep:new THREE.Color('#0A33BF'), glass:new THREE.Color('#4D80FF') };
  const c = new THREE.Color(baseColor);
  return { pastel:c.clone().offsetHSL(0,-.15,.25), light:c.clone().offsetHSL(0,-.05,.12), medium:c.clone(), deep:c.clone().offsetHSL(.01,.1,-.12), glass:c.clone() };
};

/* ============ single chip viewer (hero slogan + earned modal) ============ */
const chipGeometry = (r, h, seg) => { const g = new THREE.CylinderGeometry(r, r, h, seg); g.rotateX(Math.PI/2); g.rotateZ(Math.PI/2); return g; };
const backOf = tex => { const t = tex.clone(); t.center.set(.5,.5); t.rotation = Math.PI; t.needsUpdate = true; return t; };
function chipViewer(canvas){
  const r = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  r.setPixelRatio(Math.min(devicePixelRatio,2)); r.setSize(canvas.clientWidth, canvas.clientHeight, false);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30,1,.1,50); cam.position.z = 6.2;
  const hemi = new THREE.HemisphereLight(0xffffff, 0x2f69ff, 1.6); sc.add(hemi);
  const k = new THREE.DirectionalLight(0xffffff,1.6); k.position.set(-4,6,6); sc.add(k);
  const rim = new THREE.DirectionalLight(0xffffff,1.2); rim.position.set(5,3,-4); sc.add(rim);
  const geo = chipGeometry(1.3,.2,72);
  const edge = edgeTexture(); edge.wrapS = THREE.RepeatWrapping; edge.repeat.set(2,1);
  const mk = map => new THREE.MeshPhysicalMaterial({map, bumpMap:map, bumpScale:2, roughness:.32, metalness:.25, clearcoat:.8, clearcoatRoughness:.15, emissiveIntensity:.08});
  const em = mk(edge), fm = mk(null), bm = mk(null); const mesh = new THREE.Mesh(geo,[em,fm,bm]); sc.add(mesh);
  let on = true, raf = 0; const clock = makeClock();
  const loop = () => { if (!on) return; raf = requestAnimationFrame(loop); const t = clock.getElapsedTime();
    mesh.rotation.y = t*1.1; mesh.rotation.x = Math.sin(t*.7)*.12; mesh.position.y = Math.sin(t*1.4)*.12; r.render(sc,cam); };
  loop();
  return {
    set(label, sub, hex){ fm.map?.dispose(); bm.map?.dispose(); const tx = chipTexture(label,sub), bx = backOf(tx);
      fm.map = fm.bumpMap = tx; bm.map = bm.bumpMap = bx; fm.needsUpdate = bm.needsUpdate = true;
      const P = getDynamicColors(hex); [em,fm,bm].forEach(m=>{ m.color.copy(P.medium); m.emissive.copy(P.medium); }); hemi.groundColor.copy(P.medium); },
    run(v){ if (v && !on) { on = true; loop(); } else if (!v) { on = false; cancelAnimationFrame(raf); } },
  };
}

/* ============ main scene: floating chips ============ */
let scene = null;
function createScene(ballColor, canvas, container, onReady){
  const sceneT = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, container.clientWidth/container.clientHeight, .1, 100);
  camera.position.set(0,0,11);
  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true, powerPreference:'high-performance'});
  let dpr = Math.min(devicePixelRatio,1.5); renderer.setPixelRatio(dpr); renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const hemiLight = new THREE.HemisphereLight(0xffffff, new THREE.Color(ballColor), 1.6); sceneT.add(hemiLight);
  const keyLight = new THREE.DirectionalLight(0xffffff,1.4); keyLight.position.set(-6,10,8); sceneT.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0xffffff,1.25); rimLight.position.set(8,7,-8); sceneT.add(rimLight);
  const frontLight = new THREE.DirectionalLight(0xffffff,.4); frontLight.position.set(0,0,11); sceneT.add(frontLight);
  const sideBounceLight = new THREE.DirectionalLight(0xffffff,.3); sideBounceLight.position.set(-9,-2,4); sceneT.add(sideBounceLight);

  let viewportWidth = 10, viewportHeight = 6;
  const updateFrustumBounds = () => { const fovRad = THREE.MathUtils.degToRad(camera.fov); viewportHeight = 2*Math.tan(fovRad/2)*camera.position.z; viewportWidth = viewportHeight*(container.clientWidth/container.clientHeight); };
  updateFrustumBounds();
  const isMobile = () => innerWidth < 768;

  const palette = getDynamicColors(ballColor);
  const palHero = palette, palLime = getDynamicColors('#E1FC03'), palPink = getDynamicColors('#FFC5C2');
  const ROLES = ['pastel','light','medium','deep','glass'];
  const curPal = {pastel:new THREE.Color(),light:new THREE.Color(),medium:new THREE.Color(),deep:new THREE.Color(),glass:new THREE.Color()};
  for (const r of ROLES) curPal[r].copy(palHero[r]);
  const ROLE_CYCLE = ['medium','light','deep','glass','pastel','medium','light','deep','glass','medium','light'];

  const geo = chipGeometry(1,.16,48);
  const edgeTex = edgeTexture(); edgeTex.wrapS = THREE.RepeatWrapping; edgeTex.repeat.set(2,1);
  const texCache = new Map();
  const tex = (l,s) => { const k = l + '|' + s; if (!texCache.has(k)) { const f = chipTexture(l,s); texCache.set(k,{f, b:backOf(f)}); } return texCache.get(k); };
  const mk = map => new THREE.MeshStandardMaterial({map, bumpMap:map, bumpScale:2, roughness:.3, metalness:.22, transparent:true});

  const balls = []; let shapeR = 1, started = false;
  const spawnTop = (b, spread) => { b.position.set((Math.random()-.5)*viewportWidth*.9, viewportHeight/2 + b.radius + .3 + Math.random()*spread, (Math.random()-.5)*2.5); b.velocity.set(0,-.02,0); };
  function addChip(spec, i, count){
    const t = tex(spec.label, spec.sub);
    const mats = [mk(edgeTex), mk(t.f), mk(t.b)];
    const mesh = new THREE.Mesh(geo, mats); mesh.visible = false; sceneT.add(mesh);
    const crowd = count <= 11 ? 1 : Math.max(.62, 1 - (count-11)*.02);
    const radius = (.48 + Math.random()*.3) * crowd * CFG.chipSize * (isMobile() ? .8 : 1);
    const sign = Math.random() < .5 ? -1 : 1;
    const b = { key:spec.key, mesh, mats, radius, mass:radius**3, role:ROLE_CYCLE[i % ROLE_CYCLE.length], id:balls.length + Math.random()*100,
      position:new THREE.Vector3(), velocity:new THREE.Vector3(), visualScale:.001, grow:0, leaving:false,
      shapeTarget:new THREE.Vector3(), fall:(.0016 + Math.random()*.0012) * CFG.fallSpeed,
      axis:new THREE.Vector3(1,(Math.random()-.5)*.7,(Math.random()-.5)*.3).normalize(), flip:Math.random()*Math.PI*2, sign,
      baseFlip:(.02 + Math.random()*.03)*sign, flipVel:0, tilt:(Math.random()-.5)*.6, stagger:Math.random() };
    spawnTop(b, started ? viewportHeight*.6 : viewportHeight*1.2);
    balls.push(b);
  }
  const removeChip = b => { sceneT.remove(b.mesh); b.mats.forEach(m=>m.dispose()); balls.splice(balls.indexOf(b),1); };

  // heart outline: one chip per point, evenly spaced along the curve
  const assignShapeTargets = () => {
    const live = balls.filter(b=>!b.leaving), N = live.length; if (!N) return;
    const S2 = Math.min(viewportWidth*.26, viewportHeight*.3), cy = -viewportHeight*.02;
    const pts = []; const M = 400;
    for (let k=0;k<M;k++){ const t = k/M*Math.PI*2; pts.push([16*Math.sin(t)**3/17, (13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t))/17 + .15]); }
    const cum = [0]; for (let k=1;k<=M;k++){ const a = pts[k-1], c = pts[k%M]; cum.push(cum[k-1] + Math.hypot(c[0]-a[0], c[1]-a[1])); }
    const total = cum[M];
    if (N <= 2) { live.forEach((b,j)=>b.shapeTarget.set((j-(N-1)/2)*S2*.5, cy, 0)); shapeR = S2*.35; return; }
    live.forEach((b,j) => { const target = j/N*total; let k = 0; while (cum[k+1] < target) k++; const p = pts[k];
      b.shapeTarget.set(p[0]*S2, p[1]*S2 + cy, (Math.random()-.5)*.2); });
    shapeR = Math.max(.12, total*S2/N*.5);
  };
  function setChips(specs){
    const keys = new Set(specs.map(s=>s.key));
    balls.forEach(b => { if (!keys.has(b.key)) b.leaving = true; });
    specs.forEach((s,i) => { if (!balls.find(b=>b.key===s.key && !b.leaving)) addChip(s, i, specs.length); });
    assignShapeTargets();
  }

  const mouseProjVec = new THREE.Vector3(), mouseWorld3D = new THREE.Vector3();
  const updateMouse3D = () => { mouseProjVec.set(mousePos.x, mousePos.y, .5); mouseProjVec.unproject(camera);
    const dir = mouseProjVec.sub(camera.position).normalize(); const distance = -camera.position.z/dir.z; mouseWorld3D.copy(camera.position).add(dir.multiplyScalar(distance)); };
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const smoothstep = (a,b,x) => { const t = clamp01((x-a)/(b-a)); return t*t*(3-2*t); };
  const lerp = (a,b,t) => a + (b-a)*t;
  const diffVec = new THREE.Vector3(), collideDiff = new THREE.Vector3(), relVel = new THREE.Vector3(), prevMouseWorld = new THREE.Vector3();
  const qFlip = new THREE.Quaternion(), qTilt = new THREE.Quaternion(), Y = new THREE.Vector3(0,1,0);
  let animationFrameId = 0, reportedReady = false, perfLast = 0, perfAcc = 0, perfN = 0, lowRes = false, hiddenFor = 0, lastTime = 0;
  const clock = makeClock();

  const simulateAndRender = () => {
    animationFrameId = requestAnimationFrame(simulateAndRender);
    const time = clock.getElapsedTime(), dt = Math.min(.1, time - lastTime); lastTime = time;
    if (control.calm || !CFG.enabled) { hiddenFor += dt; if (hiddenFor > .7) return; } else hiddenFor = 0;
    if (!lowRes && started) { perfAcc += dt; perfN++; if (perfN >= 90) { if (perfAcc/perfN > 1/40) { lowRes = true; renderer.setPixelRatio(1); renderer.setSize(container.clientWidth, container.clientHeight); } perfAcc = 0; perfN = 0; } }
    updateMouse3D();
    if (control.started && !started) { started = true; balls.forEach(b => b.velocity.set(0, -(.03 + Math.random()*.04), 0)); }

    const progress = control.progress;
    const heroF = 1 - smoothstep(.30,.80,progress);
    const dropF = smoothstep(.40,.95,progress) * (1 - smoothstep(1.25,1.75,progress));
    const shapeF = smoothstep(1.40,2.05,progress) * (1 - smoothstep(2.55,3.0,progress));
    const flyF = smoothstep(2.7,3.45,progress);
    const bLime = smoothstep(.55,1.05,progress), bPink = smoothstep(1.40,1.95,progress);
    for (const role of ROLES) curPal[role].copy(palHero[role]).lerp(palLime[role],bLime).lerp(palPink[role],bPink);
    hemiLight.groundColor.copy(curPal.medium);
    const isMouseInteracting = Math.abs(mousePos.x) < .99 || Math.abs(mousePos.y) < .99;
    const mouseSpeed = isMouseInteracting ? Math.min(3, mouseWorld3D.distanceTo(prevMouseWorld)) : 0; prevMouseWorld.copy(mouseWorld3D);
    let damping = .91; damping = lerp(damping,.985,dropF); damping = lerp(damping,.88,shapeF);
    const floorY = -viewportHeight/2 + .05, topY = viewportHeight/2, xBound = viewportWidth/2 - .2;
    const rain = heroF > .5;

    if (started) for (const b of [...balls]) {
      if (b.leaving) { b.visualScale *= .86; if (b.visualScale < .01) removeChip(b); continue; }
      if (heroF > .01) { b.velocity.y -= b.fall * heroF; b.velocity.x += Math.sin(time*.8 + b.id*1.7) * .0008 * heroF; }
      if (!rain && heroF < .99 && dropF < .05 && shapeF < .05) { b.velocity.x += Math.sin(time*.4 + b.id) * .0005; b.velocity.y += Math.cos(time*.5 + b.id*1.3) * .0005; b.velocity.x -= b.position.x*.0006; b.velocity.y -= b.position.y*.0008; }
      if (dropF > .001) b.velocity.y -= .011 * dropF;
      if (shapeF > .001) { const k = .06*shapeF; b.velocity.x += (b.shapeTarget.x-b.position.x)*k; b.velocity.y += (b.shapeTarget.y-b.position.y)*k; b.velocity.z += (b.shapeTarget.z-b.position.z)*k; }
      if (isMouseInteracting && flyF < .5) {
        diffVec.subVectors(b.position, mouseWorld3D); const d = diffVec.length(), down = mousePos.isDown;
        const R = down ? 4.4*1.4 : 4.4, F = down ? .05*1.7 : .05;
        if (d < R && d > .0001) { const ratio = d/R, sf = 1 - ratio*ratio*(3-2*ratio), push = sf*F*(1+mouseSpeed*3.2);
          diffVec.normalize(); diffVec.z *= .12; diffVec.normalize(); b.velocity.addScaledVector(diffVec,push); b.flipVel += push*.12*b.sign; }
      }
      b.velocity.multiplyScalar(damping);
      if (b.velocity.lengthSq() > 1) b.velocity.setLength(1);
      b.position.addScaledVector(b.velocity,1);
      if (rain && b.position.y < floorY - b.radius - .4) spawnTop(b, 1.5);
      if (!Number.isFinite(b.position.x + b.position.y + b.position.z + b.velocity.x + b.velocity.y + b.velocity.z)) { spawnTop(b, 1); }
      b.grow = Math.min(1, b.grow + .04);
      const targetVis = Math.min(b.radius, lerp(b.radius, shapeR, shapeF));
      b.visualScale += (targetVis*b.grow - b.visualScale)*.12;
      const spinTarget = b.baseFlip * (.3 + .7*heroF) * (1-shapeF);
      b.flipVel += (spinTarget - b.flipVel)*.05 + Math.min(.004, b.velocity.length()*.02)*dropF*b.sign;
      b.flipVel = Math.max(-.2, Math.min(.2, b.flipVel));
      if (shapeF > .01) { const near = Math.round(b.flip/Math.PI)*Math.PI; b.flip = lerp(b.flip, near, .08*shapeF); b.flipVel *= 1 - .2*shapeF; }
      b.flip += b.flipVel;
    }

    const act = balls.filter(b => !b.leaving);
    const collideScale = .28 * (1 - .9*shapeF) * (1 - .5*heroF);
    if (started && collideScale > .001) for (let step=0; step<3; step++)
      for (let i=0;i<act.length;i++){ const b1 = act[i];
        for (let j=i+1;j<act.length;j++){ const b2 = act[j];
          collideDiff.subVectors(b2.position,b1.position); const dist = collideDiff.length(), minDist = b1.visualScale + b2.visualScale;
          if (dist < minDist && dist > .001) { const overlap = minDist - dist; collideDiff.multiplyScalar(1/dist); const tm = b1.mass + b2.mass;
            b1.position.addScaledVector(collideDiff, -overlap*(b2.mass/tm)*collideScale); b2.position.addScaledVector(collideDiff, overlap*(b1.mass/tm)*collideScale);
            relVel.subVectors(b2.velocity,b1.velocity); const van = relVel.dot(collideDiff);
            if (van < -.0001) { const imp = -1.02*van/(1/b1.mass + 1/b2.mass); b1.velocity.addScaledVector(collideDiff,-imp/b1.mass); b2.velocity.addScaledVector(collideDiff,imp/b2.mass); } } } }

    const restitution = .30 + .35*dropF, camZ = camera.position.z;
    for (const b of balls){
      const r = b.visualScale;
      if (started && !b.leaving) {
        if (b.position.x < -xBound + r) { b.position.x = -xBound + r; b.velocity.x *= -.3; }
        else if (b.position.x > xBound - r) { b.position.x = xBound - r; b.velocity.x *= -.3; }
        if (!rain && b.position.y - r < floorY) { b.position.y = floorY + r; if (b.velocity.y < 0) b.velocity.y = -b.velocity.y*restitution; if (dropF > .3) { b.velocity.x *= .86; b.flipVel *= .8; } }
        if (!rain && b.position.y + r > topY + 2) { b.position.y = topY + 2 - r; b.velocity.y *= -.3; }
        if (b.position.z < -2) { b.position.z = -2; b.velocity.z *= -.3; } else if (b.position.z > 2) { b.position.z = 2; b.velocity.z *= -.3; }
      }
      // release: a pure function of scroll, so scrolling back up always brings the chips back
      const local = smoothstep(b.stagger*.5, b.stagger*.5 + .5, flyF);
      const spread = 1 + local*1.4, z = b.position.z + local*local*15;
      const op = 1 - smoothstep(camZ-2.6, camZ-.4, z);
      b.mesh.visible = started && op > .01;
      b.mesh.position.set(b.position.x*spread, b.position.y*spread, z);
      qFlip.setFromAxisAngle(b.axis, b.flip + local*3); qTilt.setFromAxisAngle(Y, b.tilt*(1-shapeF) + Math.sin(time*.3 + b.id)*.12*(1-shapeF));
      b.mesh.quaternion.copy(qTilt).multiply(qFlip); b.mesh.scale.setScalar(Math.max(.001, r));
      const c = curPal[b.role]; b.mats.forEach(m => { m.color.copy(c); m.opacity = op; });
    }
    renderer.render(sceneT,camera);
    if (!reportedReady) { reportedReady = true; onReady(); }
  };
  simulateAndRender();

  let lastW = 0, lastH = 0;
  const handleResize = () => { const w = container.clientWidth, h = container.clientHeight; if (w === lastW && Math.abs(h - lastH) < 160 && lastH) return; lastW = w; lastH = h; camera.aspect = w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h); updateFrustumBounds(); assignShapeTargets(); };
  const ro = new ResizeObserver(handleResize); ro.observe(container);
  const onVis = () => { cancelAnimationFrame(animationFrameId); if (!document.hidden) { lastTime = clock.getElapsedTime(); simulateAndRender(); } };
  document.addEventListener('visibilitychange', onVis);
  return { setChips, dispose(){ cancelAnimationFrame(animationFrameId); ro.disconnect(); document.removeEventListener('visibilitychange', onVis);
    [...balls].forEach(removeChip); geo.dispose(); edgeTex.dispose(); texCache.forEach(t=>{ t.f.dispose(); t.b.dispose(); }); renderer.dispose(); } };
}

function rebuildScene(){
  if (!scene) return;
  scene.dispose(); const old = $('#gl'); const c = document.createElement('canvas'); c.id = 'gl'; old.replaceWith(c);
  try { scene = createScene(theme().b, c, $('#stage'), () => {}); syncChips(); } catch { scene = null; }
}

/* ============ loader ============ */
let ready = false, value = 0, last = performance.now(), leaving = false;
function loaderTick(now){
  const dt = Math.min(.05, (now-last)/1000); last = now;
  if (!ready) value += (92 - value) * 1.7 * dt; else { value += (100 - value) * 6 * dt; if (value >= 99.4) value = 100; }
  $('#ldFill').style.width = value + '%'; $('#ldCount').textContent = String(Math.floor(value)).padStart(3,'0') + '%';
  $('#ldStatus').textContent = value < 100 ? T('loader.1', 'Every sober day counts') : T('loader.2', 'One day at a time');
  if (value >= 99.9 && ready && !leaving) { leaving = true;
    setTimeout(() => $('#loader').classList.add('leaving'), 140);
    setTimeout(() => { $('#loader').remove(); control.started = true; document.body.classList.add('in'); computeProgress(); observeReveals(); }, 660);
    return; }
  requestAnimationFrame(loaderTick);
}
requestAnimationFrame(loaderTick);

/* ============ boot ============ */
let miniViewer = null;
renderThemes(); renderAll(); applyBg(true); initGoogle();
$('#xlBtn').onclick = downloadXlsx; $('#langBtn').onclick = langDlg; $('#slipBtn').onclick = () => go('tips');
/* app: one menu for everything in the top bar */
{
  const btn = $('#menuBtn'), menu = $('#topMenu');
  const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  const open = () => { menu.querySelector('[data-mi=slipBtn]').hidden = !CFG.tips; menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); menu.querySelector('[role=menuitem]:not([hidden])')?.focus({preventScroll:true}); };
  btn.onclick = e => { e.stopPropagation(); menu.hidden ? open() : close(); };
  if (NATIVE) menu.querySelectorAll('a.ext').forEach(a => { a.href = SITE + a.getAttribute('href'); a.target = '_blank'; a.rel = 'noopener'; });
  menu.addEventListener('click', e => { const it = e.target.closest('[data-mi]'); if (!it && !e.target.closest('a')) return; close(); if (!it) return;
    if (it.dataset.mi === 'help' || it.dataset.mi === 'about') go(it.dataset.mi); else $('#' + it.dataset.mi)?.click(); });
  document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('#topMenu')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { close(); btn.focus(); } });
}

await restoreSession().catch(() => {});
if (!(await openPartnerFromLink())) { if (location.hash === '#tips' && CFG.tips) { history.replaceState(null, '', location.pathname); setTimeout(() => go('tips'), 300); } else openOnb(); }
initLang(); pullPartnerMsgs();
if (!NATIVE && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
await Promise.race([Promise.all([document.fonts.load('700 100px Raleway'), document.fonts.load('700 32px "JetBrains Mono"')]), new Promise(r=>setTimeout(r,1500))]).catch(()=>{});
if (NET) try { const r = await Promise.race([fetch(API + '/api/settings').then(r => r.ok ? r.json() : null), new Promise(r=>setTimeout(()=>r(null),1500))]); if (r && typeof r === 'object') { CFG = {...DEFAULTS, ...r, brand:{...BRAND0, ...(r.brand||{})}}; renderAll(); } } catch {}
applyBrand();
if (APPMODE) ready = true; else try { scene = createScene(theme().b, $('#gl'), $('#stage'), () => { ready = true; }); syncChips(); } catch (e) { ready = true; }
if (!APPMODE) try { miniViewer = chipViewer($('#miniChip')); miniViewer.set('24','HOURS',theme().b); const miniObs = new IntersectionObserver(es => miniViewer.run(es[0].isIntersecting)); miniObs.observe($('#miniChip')); } catch {}
setTimeout(() => { ready = true; }, 6000);
}
