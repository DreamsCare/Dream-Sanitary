import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bell, BellOff, Check, ChevronDown, Heart, House,
  LogOut, Mail, MapPin, Menu, MessageCircle, Minus, Pause, Play, Plus, Search, Send, ShoppingBag, Sparkles, Store, X,
} from 'lucide-react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { articles, defweLocations, faqs, pageContent, products as initialProducts, retailStockists, stockistCounties, stockists } from './data.js';

const money = (amount) => `KSh ${Number(amount).toLocaleString('en-KE')}`;
const siteUrl = 'https://dreamsanitary.com';
export const SeoMetadataContext = createContext(null);
const whatsappUrl = 'https://wa.me/254722212212';
const websiteWhatsAppMessage = 'Hello, I found Dreams through your website and would like to know more.';
const whatsappLink = (message = websiteWhatsAppMessage) => `${whatsappUrl}?text=${encodeURIComponent(message)}`;
const supportEmail = 'care@dreamsanitary.com';
const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL
  || (import.meta.env.PROD ? 'https://dream-sanitary.onrender.com' : '')).replace(/\/+$/, '');
const apiUrl = (path) => `${apiBaseUrl}${path}`;
async function supportRequest(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(apiUrl(path), {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.error || 'The support chat could not be reached. Please try again.');
    error.status = response.status;
    throw error;
  }
  return result;
}

function getSavedSupportChat() {
  try {
    const stored = JSON.parse(localStorage.getItem('dreams-support-chat') || 'null');
    if (stored && /^[\da-f-]{36}$/i.test(stored.id) && /^[\da-f]{64}$/i.test(stored.visitorToken)) {
      return stored;
    }
  } catch {
    return null;
  }
  return null;
}

function saveSupportChat(chat) {
  localStorage.setItem('dreams-support-chat', JSON.stringify(chat));
}

function formatChatTime(date) {
  return new Date(date).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function appendChatMessages(current, incoming) {
  const seen = new Set(current.map((message) => String(message.id)));
  return [...current, ...incoming.filter((message) => !seen.has(String(message.id)))];
}

function playSupportNotificationSound(context) {
  const start = context.currentTime;
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(880, start);
  oscillator.frequency.setValueAtTime(660, start + 0.13);
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(0.14, start + 0.025);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.32);
  oscillator.connect(volume);
  volume.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + 0.33);
}

const deliveryOptions = [
  { value: 'nairobi-cbd', label: 'Nairobi CBD', fee: 0, areas: 'Nairobi CBD' },
  { value: 'nairobi-other', label: 'Other Nairobi', fee: 300, areas: 'Westlands, Dagoretti, Lang’ata, Embakasi, Kasarani, Starehe, Makadara, Kamukunji, Njiru and Kibra' },
  { value: 'nairobi-metro', label: 'Nairobi Metropolitan', fee: 350, areas: 'Kiambu: Ruiru, Kikuyu, Thika, Limuru, Juja, Kiambu town, Karuri, Ruaka, Kahawa and Githunguri. Kajiado: Ngong, Kitengela, Ongata Rongai, Kiserian, Kajiado town and Bissil. Machakos: Athi River, Mlolongo, Syokimau, Machakos town and Kangundo-Tala. Murang’a: Kenol, Kabati, Kandara and Gatanga.' },
  { value: 'rest-of-kenya', label: 'Other parts of Kenya', fee: 400, areas: 'All other counties' },
];
const checkoutKeyStorage = 'dreams-checkout-key';

function createCheckoutKey() {
  const key = window.crypto.randomUUID();
  try {
    localStorage.setItem(checkoutKeyStorage, key);
  } catch {
    // Checkout can still proceed for this page session if browser storage is unavailable.
  }
  return key;
}

function getCheckoutKey() {
  try {
    const stored = localStorage.getItem(checkoutKeyStorage);
    if (stored && /^[\da-f]{8}-([\da-f]{4}-){3}[\da-f]{12}$/i.test(stored)) return stored;
  } catch {
    // Generate an in-memory key when browser storage is unavailable.
  }
  return createCheckoutKey();
}

function setMetaTag(attribute, key, content) {
  let meta = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attribute, key);
    document.head.append(meta);
  }
  meta.setAttribute('content', content);
}

function usePageMeta(title, description, { noindex = false, structuredData, socialImage: socialImagePath } = {}) {
  const { pathname } = useLocation();
  const seoMetadata = useContext(SeoMetadataContext);
  const pageTitle = title ? `${title} | Dreams Period Panties` : 'Period & Sanitary Panties in Kenya | Dreams Period Panties';
  const pageDescription = description || (title
    ? `${title}. Explore Dreams period panties, product information and customer support in Kenya.`
    : 'Shop Dreams disposable period and sanitary panties in Kenya. S/M, M/L, L/XL; 10 per pack from KSh 750. Find Nairobi retailers, delivery and wholesale.');
  const canonicalPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const canonicalUrl = new URL(canonicalPath, siteUrl).href;
  if (seoMetadata) Object.assign(seoMetadata, { title: pageTitle, description: pageDescription, noindex, canonicalUrl, structuredData });

  useEffect(() => {
    const socialImage = new URL(socialImagePath || '/images/Pink Satin Period Care Portrait.png', siteUrl).href;

    document.title = pageTitle;
    setMetaTag('name', 'description', pageDescription);
    setMetaTag('name', 'robots', noindex ? 'noindex, follow' : 'index, follow');
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:site_name', 'Dreams Period Panties');
    setMetaTag('property', 'og:title', pageTitle);
    setMetaTag('property', 'og:description', pageDescription);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', socialImage);
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', pageTitle);
    setMetaTag('name', 'twitter:description', pageDescription);
    setMetaTag('name', 'twitter:image', socialImage);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.append(canonical);
    }
    canonical.href = canonicalUrl;

    const schemaScriptId = 'route-structured-data';
    let schemaScript = document.getElementById(schemaScriptId);
    if (structuredData) {
      if (!schemaScript) {
        schemaScript = document.createElement('script');
        schemaScript.id = schemaScriptId;
        schemaScript.type = 'application/ld+json';
        document.head.append(schemaScript);
      }
      schemaScript.textContent = JSON.stringify(structuredData);
    } else {
      schemaScript?.remove();
    }
    window.scrollTo(0, 0);
  }, [pageTitle, pageDescription, noindex, pathname, canonicalUrl, structuredData, socialImagePath]);
}

function Header({ cartCount }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setMenuOpen(false), [location.pathname]);

  const links = [
    ['Shop', '/shop'],
    ['How it works', '/how-it-works'],
    ['Size guide', '/size-guide'],
    ['Our story', '/about'],
    ['FAQ', '/faq'],
    ['Where to buy', '/where-to-buy'],
    ['Contact', '/contact'],
  ];

  return (
    <>
      <div className="announcement" role="region" aria-label="Period Protection reimagined">
        <div className="announcement-track" aria-hidden="true">
          <span><Sparkles size={13} /> Period Protection reimagined</span>
          <span><Sparkles size={13} /> Period Protection reimagined</span>
        </div>
      </div>
      <header className="site-header">
        <Link to="/" className="brand" aria-label="Dreams home">
          <img src="/images/Dreams Santary Icon without BG.png" alt="" />
          <span><b>DREAMS</b>{' '}<small>PERIOD PANTIES</small></span>
        </Link>
        <nav id="main-navigation" className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          {links.map(([label, path]) => <NavLink key={path} to={path}>{label}{' '}</NavLink>)}
          <Link className="nav-mobile-cta" to="/contact">Contact us <ArrowUpRight size={15} /></Link>
        </nav>
        <div className="header-actions">
          <Link to="/cart" className="cart-button" aria-label={`Cart, ${cartCount} items`}>
            <ShoppingBag size={19} /><span>Bag</span><i key={cartCount}>{cartCount}</i>
          </Link>
          <button className="menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-controls="main-navigation" aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </>
  );
}

function MobileTabBar({ cartCount }) {
  const { pathname } = useLocation();

  return (
    <nav className="mobile-tab-bar" aria-label="Quick navigation">
      <NavLink to="/" end className={({ isActive }) => `mobile-tab-link${isActive ? ' is-active' : ''}`}>
        <span className="mobile-tab-icon"><House size={21} strokeWidth={1.8} /></span><span>Home</span>
      </NavLink>
      <NavLink to="/shop" className={({ isActive }) => `mobile-tab-link${isActive || pathname.startsWith('/products/') ? ' is-active' : ''}`}>
        <span className="mobile-tab-icon"><Store size={21} strokeWidth={1.8} /></span><span>Shop</span>
      </NavLink>
      <NavLink to="/cart" className={({ isActive }) => `mobile-tab-link${isActive ? ' is-active' : ''}`}>
        <span className="mobile-tab-icon"><ShoppingBag size={21} strokeWidth={1.8} />{cartCount > 0 && <i>{cartCount}</i>}</span><span>Bag</span>
      </NavLink>
      <NavLink to="/contact" className={({ isActive }) => `mobile-tab-link${isActive ? ' is-active' : ''}`}>
        <span className="mobile-tab-icon"><MessageCircle size={21} strokeWidth={1.8} /></span><span>Help</span>
      </NavLink>
    </nav>
  );
}

const holidayPhotos = [
  '/Christmas_images/1.jpg',
  '/Christmas_images/2.jpg',
  '/Christmas_images/3.jpg',
  '/Christmas_images/4.jpg',
  '/Christmas_images/5.jpg',
  '/Christmas_images/7.jpg',
  '/Christmas_images/8.jpg',
  '/Christmas_images/1eTv8Xadnm3ic6wMSM2DS-2000x3000.jpg',
];
const holidayPhotosReverse = [...holidayPhotos].reverse();

function HolidayPhotoRow({ photos, direction }) {
  const imageGroup = (isDuplicate = false) => (
    <div className="holiday-photo-group" aria-hidden={isDuplicate || undefined}>
      {photos.map((src) => <img key={src} src={src} alt="" loading="lazy" decoding="async" />)}
    </div>
  );

  return (
    <div className="holiday-photo-window" aria-hidden="true">
      <div className={`holiday-photo-track ${direction}`}>
        {imageGroup()}
        {imageGroup(true)}
      </div>
    </div>
  );
}

function HolidayGreetings() {
  return (
    <section className="holiday-greetings" aria-labelledby="holiday-greeting-title">
      <HolidayPhotoRow photos={holidayPhotos} direction="holiday-photo-track-right" />
      <div className="holiday-greeting-copy">
        <h2 id="holiday-greeting-title">Season’s Greetings</h2>
        <p className="holiday-greeting-subtitle">A season of Love, Joy &amp; Beautiful Moments.</p>
        <p className="holiday-greeting-message">As the year comes to a close, we wish you and your loved ones a wonderful festive season filled with Happiness, Warmth and memorable Moments.</p>
        <p className="holiday-greeting-signoff">With Love,<br /><b>Dreams Period Panties</b></p>
      </div>
      <HolidayPhotoRow photos={holidayPhotosReverse} direction="holiday-photo-track-left" />
    </section>
  );
}

function FestiveSplash() {
  const canvasRef = useRef(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(false);
      return undefined;
    }

    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) {
      console.error('Unable to render fireworks because a 2D canvas is unavailable.');
      setVisible(false);
      return undefined;
    }

    let width = 0;
    let height = 0;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1);
    const rockets = [];
    const particles = [];
    const flashes = [];
    const colors = ['255, 199, 101', '246, 112, 145', '132, 218, 228', '255, 244, 220'];
    const randomBetween = (min, max) => min + Math.random() * (max - min);

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const launchRocket = () => {
      rockets.push({
        x: randomBetween(width * 0.12, width * 0.88),
        y: height + 12,
        vx: randomBetween(-24, 24),
        vy: -randomBetween(610, 750),
        targetY: randomBetween(height * 0.16, height * 0.5),
        color: colors[Math.floor(Math.random() * colors.length)],
        trail: [],
      });
    };

    const explode = (rocket) => {
      const count = Math.floor(randomBetween(135, 160));
      const offset = randomBetween(0, Math.PI * 2);
      flashes.push({ x: rocket.x, y: rocket.y, color: rocket.color, age: 0, life: 0.22 });

      for (let index = 0; index < count; index += 1) {
        const angle = offset + (Math.PI * 2 * index) / count + randomBetween(-0.025, 0.025);
        const speed = randomBetween(115, 310);
        particles.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: rocket.color,
          age: 0,
          life: randomBetween(0.95, 1.45),
          bright: Math.random() > 0.72,
        });
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const startedAt = performance.now();
    let lastFrameAt = startedAt;
    let nextLaunchAt = 0;
    let launchCount = 0;
    let animationFrame;

    const animate = (now) => {
      const elapsed = now - startedAt;
      const frameDuration = now - lastFrameAt;
      if (frameDuration < 1000 / 30) {
        animationFrame = window.requestAnimationFrame(animate);
        return;
      }

      const delta = Math.min(frameDuration / 1000, 0.05);
      lastFrameAt = now;

      context.globalAlpha = 1;
      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = 'source-over';

      if (launchCount < 4 && elapsed >= nextLaunchAt) {
        launchRocket();
        launchCount += 1;
        nextLaunchAt = launchCount * 650;
      }

      for (let index = rockets.length - 1; index >= 0; index -= 1) {
        const rocket = rockets[index];
        rocket.x += rocket.vx * delta;
        rocket.y += rocket.vy * delta;
        rocket.vy += 210 * delta;
        rocket.trail.push({ x: rocket.x, y: rocket.y });
        if (rocket.trail.length > 9) rocket.trail.shift();

        context.beginPath();
        rocket.trail.forEach((point, trailIndex) => {
          if (trailIndex === 0) context.moveTo(point.x, point.y);
          else context.lineTo(point.x, point.y);
        });
        context.strokeStyle = `rgba(${rocket.color}, 0.82)`;
        context.lineWidth = 1.6;
        context.stroke();
        context.beginPath();
        context.arc(rocket.x, rocket.y, 1.8, 0, Math.PI * 2);
        context.fillStyle = `rgb(${rocket.color})`;
        context.fill();

        if (rocket.y <= rocket.targetY || rocket.vy >= -35) {
          explode(rocket);
          rockets.splice(index, 1);
        }
      }

      for (let index = flashes.length - 1; index >= 0; index -= 1) {
        const flash = flashes[index];
        flash.age += delta;
        if (flash.age >= flash.life) {
          flashes.splice(index, 1);
          continue;
        }

        const opacity = 1 - flash.age / flash.life;
        const radius = 72 * (flash.age / flash.life);
        const glow = context.createRadialGradient(flash.x, flash.y, 0, flash.x, flash.y, radius);
        glow.addColorStop(0, `rgba(255, 255, 255, ${opacity})`);
        glow.addColorStop(0.18, `rgba(${flash.color}, ${opacity * 0.72})`);
        glow.addColorStop(1, `rgba(${flash.color}, 0)`);
        context.fillStyle = glow;
        context.beginPath();
        context.arc(flash.x, flash.y, radius, 0, Math.PI * 2);
        context.fill();
      }

      const particleGroups = new Map();
      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        const previousX = particle.x;
        const previousY = particle.y;
        particle.age += delta;

        if (particle.age >= particle.life) {
          particles.splice(index, 1);
          continue;
        }

        const drag = Math.pow(0.986, delta * 60);
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.vx *= drag;
        particle.vy = particle.vy * drag + 205 * delta;
        const opacity = 1 - particle.age / particle.life;
        const opacityLevel = Math.max(1, Math.ceil(opacity * 4)) / 4;
        const groupKey = `${particle.color}-${particle.bright}-${opacityLevel}`;
        let group = particleGroups.get(groupKey);

        if (!group) {
          group = {
            color: particle.color,
            bright: particle.bright,
            opacity: opacityLevel,
            trails: [],
            sparks: [],
          };
          particleGroups.set(groupKey, group);
        }

        group.trails.push([previousX, previousY, particle.x, particle.y]);
        group.sparks.push([particle.x, particle.y]);
      }

      particleGroups.forEach((group) => {
        context.globalAlpha = group.opacity;
        context.beginPath();
        group.trails.forEach(([startX, startY, endX, endY]) => {
          context.moveTo(startX, startY);
          context.lineTo(endX, endY);
        });
        context.strokeStyle = `rgb(${group.color})`;
        context.lineWidth = group.bright ? 1.5 : 0.9;
        context.stroke();

        context.beginPath();
        const radius = group.bright ? 1.6 : 1;
        group.sparks.forEach(([x, y]) => {
          context.moveTo(x + radius, y);
          context.arc(x, y, radius, 0, Math.PI * 2);
        });
        context.fillStyle = group.bright ? 'rgb(255, 250, 235)' : `rgb(${group.color})`;
        context.fill();
      });
      context.globalAlpha = 1;

      if (elapsed >= 5200 || (launchCount === 4 && elapsed > 3300 && rockets.length === 0 && particles.length === 0)) {
        context.clearRect(0, 0, width, height);
        setVisible(false);
        return;
      }

      animationFrame = window.requestAnimationFrame(animate);
    };

    animationFrame = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resizeCanvas);
      context.clearRect(0, 0, width, height);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="festive-splash" aria-hidden="true">
      <canvas ref={canvasRef} className="festive-fireworks-canvas" />
    </div>
  );
}

function PagePhotoBand() {
  const { pathname } = useLocation();
  if (pathname === '/where-to-buy') return null;
  const photos = {
    '/': ['18.jpeg', 'Dreams period panties for everyday care'],
    '/shop': ['6.jpeg', 'Dreams products for your personal care routine'],
    '/where-to-buy': ['14.jpeg', 'Dreams period panty product'],
    '/cart': ['10.jpeg', 'Dreams product pack'],
    '/about': ['20.jpeg', 'Dreams customer holding her product'],
    '/size-guide': ['15.jpeg', 'Dreams period panty product'],
    '/how-it-works': ['3.jpeg', 'Dreams period panty product'],
    '/period-care': ['4.jpeg', 'Dreams customer with her product'],
    '/postpartum-care': ['12.jpeg', 'Dreams period panty product'],
    '/delivery': ['2.jpeg', 'Dreams product for customers in Kenya'],
    '/returns': ['16.jpeg', 'Dreams period panty product'],
    '/privacy': ['5.jpeg', 'Dreams period panty product'],
    '/terms': ['17.jpeg', 'Dreams period panty product'],
    '/faq': ['8.jpeg', 'Dreams product and customer'],
    '/journal': ['19.jpeg', 'Dreams customer sharing her product'],
    '/contact': ['9.jpeg', 'Dreams customer with a product pack'],
    '/wholesale': ['13.jpeg', 'Dreams product for retail partners'],
    '/products/s-m': ['7.jpeg', 'Dreams S/M period panties'],
    '/products/m-l': ['11.jpeg', 'Dreams M/L period panties'],
    '/products/l-xl': ['1.jpeg', 'Dreams L/XL period panties'],
  };
  const journalPhotos = {
    '/journal/how-to-choose-period-panties': ['0.jpeg', 'Dreams period panty product information'],
    '/journal/period-panties-kenya': ['3.jpeg', 'Dreams period panties in Kenya'],
    '/journal/disposable-period-panties-vs-other-period-products': ['5.jpeg', 'Dreams period panty product'],
    '/journal/postpartum-hygiene-products': ['12.jpeg', 'Dreams product for postpartum care'],
    '/journal/disposable-sanitary-product-disposal': ['16.jpeg', 'Dreams period panty product'],
    '/journal/period-panty-size-guide': ['2.jpeg', 'Dreams period panty size options'],
  };
  const [image, alt] = photos[pathname] || journalPhotos[pathname] || ['0.jpeg', 'Dreams period panty product'];
  return <section className="route-photo-band" aria-label="Dreams care and comfort">
    <img src={`/images/${image}`} alt={alt} loading="lazy" />
    <div><span className="eyebrow">DREAMS · WOMEN’S CARE · KENYA</span><h2>Period Protection <em>reimagined</em></h2></div>
  </section>;
}

function FloatingWhatsApp() {
  return <a className="floating-whatsapp" href={whatsappLink()} target="_blank" rel="noreferrer" aria-label="Chat with Dreams on WhatsApp">
    <MessageCircle size={26} strokeWidth={2.2} />
    <span>WhatsApp us</span>
  </a>;
}

function SupportChatWidget() {
  const [open, setOpen] = useState(false);
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [draft, setDraft] = useState('');
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [unreadReplies, setUnreadReplies] = useState(0);
  const messageEndRef = useRef(null);
  const audioContextRef = useRef(null);
  const loadedChatIdRef = useRef('');
  const lastMessageId = messages[messages.length - 1]?.id || 0;

  useEffect(() => {
    setChat(getSavedSupportChat());
  }, []);

  useEffect(() => {
    if (!chat) return undefined;
    const loadingHistory = loadedChatIdRef.current !== chat.id;
    let active = true;
    let loading = false;
    const refresh = async () => {
      if (loading) return;
      loading = true;
      try {
        const result = await supportRequest(
          `/api/support/conversations/${chat.id}/messages?after=${lastMessageId}`,
          { token: chat.visitorToken },
        );
        if (!active) return;
        if (result.messages.length) {
          if (loadingHistory) {
            if (result.messages.length < 100) loadedChatIdRef.current = chat.id;
          } else {
            const replies = result.messages.filter((message) => message.sender === 'support');
            if (replies.length) {
              setUnreadReplies((current) => open ? current : current + replies.length);
              if (alertsEnabled) {
                const context = audioContextRef.current;
                if (context?.state === 'running') playSupportNotificationSound(context);
                if (document.hidden && 'Notification' in window && window.Notification.permission === 'granted') {
                  try {
                    new window.Notification('Live Support reply', {
                      body: 'Dreams Support sent you a new reply. Open Live Support to read it.',
                      tag: `dreams-support-${chat.id}`,
                    });
                  } catch {
                    setNotice('A browser notification could not be shown; the reply is available in Live Support.');
                  }
                }
              }
            }
          }
          setMessages((current) => appendChatMessages(current, result.messages));
        }
        if (result.conversation.status !== chat.status) {
          const updatedChat = { ...chat, status: result.conversation.status };
          setChat(updatedChat);
          try {
            saveSupportChat(updatedChat);
          } catch {
            setNotice('Your chat is available in this tab, but this browser could not save it for later.');
          }
        }
      } catch (error) {
        if (active) setNotice(error.message);
      } finally {
        loading = false;
      }
    };
    refresh();
    const timer = window.setInterval(refresh, 3000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [open, alertsEnabled, chat?.id, chat?.visitorToken, chat?.status, lastMessageId]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setNotice('');
    try {
      if (chat) {
        const message = await supportRequest(`/api/support/conversations/${chat.id}/messages`, {
          method: 'POST',
          token: chat.visitorToken,
          body: { message: draft },
        });
        setMessages((current) => appendChatMessages(current, [message]));
      } else {
        const formData = new FormData(form);
        const result = await supportRequest('/api/support/conversations', {
          method: 'POST',
          body: {
            name: formData.get('name'),
            email: formData.get('email'),
            message: formData.get('message'),
            consent: formData.get('consent') === 'on',
          },
        });
        const newChat = {
          id: result.id,
          visitorToken: result.visitorToken,
          visitorName: result.visitorName,
          visitorEmail: result.visitorEmail,
          status: result.status,
        };
        loadedChatIdRef.current = result.id;
        setChat(newChat);
        setMessages(result.messages);
        setUnreadReplies(0);
        try {
          saveSupportChat(newChat);
        } catch {
          setNotice('Your chat is open in this tab, but this browser could not save it for later. Keep this tab open.');
        }
        form.reset();
      }
      setDraft('');
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  };

  const startNewChat = () => {
    try {
      localStorage.removeItem('dreams-support-chat');
    } catch {
      setNotice('This browser could not clear the previous chat from local storage.');
    }
    setChat(null);
    setMessages([]);
    loadedChatIdRef.current = '';
    setUnreadReplies(0);
    setNotice('');
  };

  const enableReplyAlerts = async () => {
    setNotice('');
    let permissionRequest = Promise.resolve('unsupported');
    if ('Notification' in window) {
      try {
        permissionRequest = window.Notification.permission === 'default'
          ? window.Notification.requestPermission()
          : Promise.resolve(window.Notification.permission);
      } catch {
        permissionRequest = Promise.resolve('denied');
      }
    }

    let soundAvailable = false;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (AudioContextConstructor) {
      try {
        const context = audioContextRef.current || new AudioContextConstructor();
        audioContextRef.current = context;
        await context.resume();
        playSupportNotificationSound(context);
        soundAvailable = true;
      } catch {
        setNotice('This browser could not enable reply sounds. You can still see new replies in Live Support.');
      }
    }

    let permission = 'unsupported';
    try {
      permission = await permissionRequest;
    } catch {
      permission = 'denied';
    }
    if (soundAvailable || permission === 'granted') {
      setAlertsEnabled(true);
      if (permission === 'denied') {
        setNotice('Reply sound is on, but browser notifications were blocked.');
      } else {
        setNotice('Reply alerts are enabled while this page is open.');
      }
    } else if (!AudioContextConstructor) {
      setNotice('Reply sounds are not supported in this browser.');
    }
  };

  const disableReplyAlerts = () => {
    setAlertsEnabled(false);
    setNotice('Reply alerts are off.');
  };

  const handleLauncherClick = () => {
    setOpen((current) => {
      const next = !current;
      if (next) setUnreadReplies(0);
      return next;
    });
  };

  return (
    <div className="support-chat-widget">
      {open && <section id="support-chat-panel" className="support-chat-panel" role="region" aria-label="Dreams Live Support">
        <header className="support-chat-header">
          <div><span className="support-chat-status-dot" /><strong>Live Support</strong><small>Replies appear here</small></div>
          <div className="support-chat-header-actions">
            {chat && <button
              type="button"
              className="support-chat-alert-toggle"
              onClick={alertsEnabled ? disableReplyAlerts : enableReplyAlerts}
              aria-pressed={alertsEnabled}
              aria-label={alertsEnabled ? 'Turn reply alerts off' : 'Enable reply alerts'}
            >
              {alertsEnabled ? <Bell size={16} /> : <BellOff size={16} />}
              <span>{alertsEnabled ? 'Alerts on' : 'Enable alerts'}</span>
            </button>}
            <button type="button" onClick={() => setOpen(false)} aria-label="Close Live Support"><X size={19} /></button>
          </div>
        </header>
        <div className="support-chat-content">
          {!chat ? <>
            <p className="support-chat-welcome">Hello! Leave a message and our team will reply here. You can optionally share an email address for reference.</p>
            <form className="support-chat-form" onSubmit={handleSubmit}>
              <label>Your name<input name="name" required maxLength="120" autoComplete="name" /></label>
              <label>Email <span>(optional)</span><input name="email" type="email" maxLength="254" autoComplete="email" /></label>
              <label>Your message<textarea name="message" required maxLength="2000" rows="3" value={draft} onChange={(event) => setDraft(event.target.value)} /></label>
              <label className="support-chat-consent"><input type="checkbox" name="consent" required /><span>I agree to the <Link to="/privacy">Privacy Policy</Link> for handling this support chat.</span></label>
              {notice && <p className="support-chat-notice" role="alert">{notice}</p>}
              <button className="support-chat-send" type="submit" disabled={busy}>{busy ? 'Starting chat…' : 'Start chat'} <Send size={15} /></button>
            </form>
          </> : <>
            <div className="support-chat-thread" aria-live="polite">
              {messages.map((message) => <article key={message.id} className={`support-chat-message ${message.sender === 'visitor' ? 'is-visitor' : 'is-support'}`}>
                <p>{message.body}</p><time dateTime={message.createdAt}>{formatChatTime(message.createdAt)}</time>
              </article>)}
              <div ref={messageEndRef} />
              {chat.status === 'closed' && <p className="support-chat-closed">This conversation is closed. Start a new chat if you need more help.</p>}
            </div>
            {notice && <p className="support-chat-notice" role="alert">{notice}</p>}
            {chat.status === 'open'
              ? <form className="support-chat-reply" onSubmit={handleSubmit}>
                <textarea aria-label="Your message" placeholder="Write a message…" required maxLength="2000" rows="2" value={draft} onChange={(event) => setDraft(event.target.value)} />
                <button type="submit" disabled={busy || !draft.trim()} aria-label="Send message">{busy ? '…' : <Send size={18} />}</button>
              </form>
              : <button className="support-chat-new" type="button" onClick={startNewChat}>Start a new chat</button>}
          </>}
        </div>
      </section>}
      <button
        className={`support-chat-launcher${open ? ' is-open' : ''}`}
        type="button"
        aria-expanded={open}
        aria-controls="support-chat-panel"
        onClick={handleLauncherClick}
      >
        {open ? <X size={20} /> : <MessageCircle size={21} />}
        <span>{open ? 'Close Live Support' : 'Live Support'}</span>
        {!open && unreadReplies > 0 && <span className="support-chat-unread" aria-label={`${unreadReplies} new replies`}>{unreadReplies}</span>}
      </button>
    </div>
  );
}

function SupportDashboard() {
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('open');
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const messageCursor = useRef(0);

  usePageMeta('Live Support inbox', 'Private Dreams Live Support inbox.', { noindex: true });

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    const refresh = async () => {
      try {
        const result = await supportRequest('/api/support/conversations', { token });
        if (!active) return;
        setConversations(result);
        setSelectedId((current) => current && result.some((conversation) => conversation.id === current)
          ? current
          : result[0]?.id || '');
      } catch (requestError) {
        if (!active) return;
        if (requestError.status === 401) setToken('');
        setError(requestError.message);
      }
    };
    refresh();
    const timer = window.setInterval(refresh, 5000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [token]);

  useEffect(() => {
    if (!token || !selectedId) {
      setMessages([]);
      return undefined;
    }
    let active = true;
    let loading = false;
    const refresh = async () => {
      if (loading) return;
      loading = true;
      try {
        const result = await supportRequest(
          `/api/support/dashboard/conversations/${selectedId}/messages?after=${messageCursor.current}`,
          { token },
        );
        if (!active) return;
        if (result.messages.length) {
          messageCursor.current = Number(result.messages[result.messages.length - 1].id);
          setMessages((current) => appendChatMessages(current, result.messages));
        }
        setSelectedStatus(result.status);
        setError('');
      } catch (requestError) {
        if (!active) return;
        if (requestError.status === 401) setToken('');
        setError(requestError.message);
      } finally {
        loading = false;
      }
    };
    messageCursor.current = 0;
    setMessages([]);
    refresh();
    const timer = window.setInterval(refresh, 3000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [token, selectedId]);

  const signIn = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await supportRequest('/api/support/login', {
        method: 'POST',
        body: { password },
      });
      setToken(result.token);
      setPassword('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const sendReply = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const message = await supportRequest(`/api/support/dashboard/conversations/${selectedId}/reply`, {
        method: 'POST',
        token,
        body: { message: draft },
      });
      messageCursor.current = Number(message.id);
      setMessages((current) => appendChatMessages(current, [message]));
      setDraft('');
    } catch (requestError) {
      if (requestError.status === 401) setToken('');
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const updateConversationStatus = async () => {
    const status = selectedStatus === 'open' ? 'closed' : 'open';
    setBusy(true);
    setError('');
    try {
      const result = await supportRequest(`/api/support/dashboard/conversations/${selectedId}/status`, {
        method: 'POST',
        token,
        body: { status },
      });
      setSelectedStatus(result.status);
      setConversations((current) => current.map((conversation) => (
        conversation.id === result.id ? { ...conversation, status: result.status } : conversation
      )));
    } catch (requestError) {
      if (requestError.status === 401) setToken('');
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  if (!token) {
    return <main className="support-dashboard-login">
      <form className="support-login-card" onSubmit={signIn}>
        <span className="eyebrow">DREAMS · CUSTOMER CARE</span>
        <h1>Support <em>inbox.</em></h1>
        <p>Sign in with the team support password to view and reply to Live Support conversations.</p>
        <label>Team password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
        {error && <p className="support-dashboard-error" role="alert">{error}</p>}
        <button className="button button-dark" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} /></button>
      </form>
    </main>;
  }

  const selected = conversations.find((conversation) => conversation.id === selectedId);
  return <main className="support-dashboard">
    <header className="support-dashboard-header">
      <div><span className="eyebrow">DREAMS · CUSTOMER CARE</span><h1>Website <em>inbox.</em></h1></div>
      <button className="support-logout" type="button" onClick={() => { setToken(''); setSelectedId(''); setConversations([]); setMessages([]); }}><LogOut size={16} /> Sign out</button>
    </header>
    <div className="support-dashboard-layout">
      <aside className="support-conversation-list" aria-label="Conversations">
        <div className="support-list-heading"><h2>Conversations</h2><span>{conversations.filter((conversation) => conversation.status === 'open').length} open</span></div>
        {conversations.length === 0
          ? <p className="support-empty">No conversations yet. New Live Support conversations will appear here.</p>
          : conversations.map((conversation) => <button
            className={`support-conversation-item${selectedId === conversation.id ? ' is-selected' : ''}`}
            key={conversation.id}
            type="button"
            onClick={() => { setSelectedId(conversation.id); setSelectedStatus(conversation.status); setError(''); }}
          >
            <span className="support-conversation-top"><strong>{conversation.visitorName}</strong><i className={conversation.status}>{conversation.status}</i></span>
            <span className="support-conversation-preview">{conversation.lastSender === 'support' ? 'You: ' : ''}{conversation.lastMessage}</span>
            <small>{new Date(conversation.updatedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</small>
          </button>)}
      </aside>
      <section className="support-conversation-view" aria-label="Selected conversation">
        {!selected ? <div className="support-empty">Select a conversation to view messages.</div> : <>
          <header className="support-thread-header">
            <div><h2>{selected.visitorName}</h2><p>{selected.visitorEmail || 'No email provided'} · Started {new Date(selected.createdAt).toLocaleString()}</p></div>
            <button type="button" className="support-status-toggle" onClick={updateConversationStatus} disabled={busy}>
              {selectedStatus === 'open' ? 'Close conversation' : 'Reopen conversation'}
            </button>
          </header>
          <div className="support-thread-messages" aria-live="polite">
            {messages.map((message) => <article key={message.id} className={`support-chat-message ${message.sender === 'visitor' ? 'is-visitor' : 'is-support'}`}>
              <p>{message.body}</p><time dateTime={message.createdAt}>{message.sender === 'support' ? 'Dreams Support · ' : ''}{new Date(message.createdAt).toLocaleString()}</time>
            </article>)}
          </div>
          {selectedStatus === 'open' && <form className="support-dashboard-reply" onSubmit={sendReply}>
            <textarea aria-label="Reply to customer" placeholder="Write a reply…" required maxLength="2000" rows="3" value={draft} onChange={(event) => setDraft(event.target.value)} />
            <button className="button button-dark" type="submit" disabled={busy || !draft.trim()}>{busy ? 'Sending…' : 'Send reply'} <Send size={16} /></button>
          </form>}
        </>}
        {error && <p className="support-dashboard-error" role="alert">{error}</p>}
      </section>
    </div>
  </main>;
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link to="/" className="footer-logo"><img src="/images/Dreams Santary Icon without BG.png" alt="Dreams Period Panties" /></Link>
          <p>Period Protection reimagined</p>
          <span className="footer-location">Kenya · Nairobi</span>
          <a className="footer-contact-link" href={whatsappLink()} target="_blank" rel="noreferrer"><MessageCircle size={15} /> +254 722 212 212</a>
          <a className="footer-contact-link" href={`mailto:${supportEmail}`}><Mail size={15} /> {supportEmail}</a>
        </div>
        <div className="footer-column"><h3>Explore</h3><Link to="/shop">Shop all</Link>{' '}<Link to="/where-to-buy">Where to buy</Link>{' '}<Link to="/about">Our story</Link>{' '}<Link to="/period-care">Period care guide</Link>{' '}<Link to="/postpartum-care">Postpartum care</Link>{' '}<Link to="/journal">Care journal</Link>{' '}<Link to="/wholesale">Partner with us</Link></div>
        <div className="footer-column"><h3>We're here to help</h3><Link to="/size-guide">Size guide</Link>{' '}<Link to="/how-it-works">How it works</Link>{' '}<Link to="/faq">FAQs</Link>{' '}<Link to="/delivery">Delivery information</Link>{' '}<Link to="/returns">Returns & refunds</Link>{' '}<Link to="/contact">Contact us</Link></div>
        <div className="footer-column"><h3>The details</h3><Link to="/privacy">Privacy policy</Link>{' '}<Link to="/terms">Terms & conditions</Link>{' '}<Link to="/contact">Contact us <ArrowUpRight size={13} /></Link>{' '}<Link to="/wholesale">Wholesale enquiry</Link>{' '}<span>Kenya · KSh</span></div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Dreams Period Panties · Nairobi, Kenya</span><span>Made with care, for you <Heart size={13} /></span></div>
    </footer>
  );
}

function ProductCard({ product, index = 0, onAdd }) {
  return (
    <article className={`product-card product-card-${index % 3}`}>
      <Link to={`/products/${product.slug}`} className="product-card-image">
        <span className="product-badge">{product.badge || product.size}</span>
        <img src={product.image} alt={product.alt || product.name} loading="lazy" />
        <span className="product-card-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
      </Link>
      <div className="product-card-info">
        <div className="product-card-title"><div><span className="eyebrow">{product.shortName || `Size ${product.size}`}</span><h3><Link to={`/products/${product.slug}`}>{product.name}</Link></h3></div><strong>{money(product.price)}<small> / pack</small></strong></div>
        <p>{product.description}</p>
        <button className="product-card-add" onClick={() => onAdd(product)}>Add to bag <ArrowRight size={15} /></button>
      </div>
    </article>
  );
}

function ProductGrid({ products, onAdd }) {
  if (!products.length) return <div className="empty-products">No products are available right now. Please try again shortly.</div>;
  return <div className="product-grid">{products.map((product, index) => <ProductCard key={product.id} product={product} index={index} onAdd={onAdd} />)}</div>;
}

function DreamsPhotoFilm() {
  const moments = [
    { image: '/images/4.jpeg', title: 'A little time for yourself', alt: 'Dreams customer holding her period panty pack' },
    { image: '/images/Stretchable Ruched Period Panty with Pink Bow.png', title: 'Soft details, everyday confidence', alt: 'Stretchable ruched period panty with a pink bow' },
    { image: '/images/White Sanitary Panty on Pink Background.png', title: 'Designed for personal care', alt: 'White sanitary panty displayed against a pink background' },
    { image: '/images/Dreams Sanitary Care Desk Flatlay.png', title: 'Thoughtful care, within reach', alt: 'Dreams sanitary care products arranged on a desk' },
    { image: '/images/9.jpeg', title: 'Care that goes with you', alt: 'Dreams S/M pack held by a customer' },
  ];
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const showMoment = (index) => setActive((index + moments.length) % moments.length);

  useEffect(() => {
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % moments.length), 4200);
    return () => window.clearInterval(timer);
  }, [playing, moments.length]);

  const moment = moments[active];
  return (
    <section className="photo-film-section" aria-label="Dreams photo stories">
      <div className="photo-film-inner">
        <div className="photo-film-heading">
          <div><span className="eyebrow">MOMENTS WITH DREAMS</span><h2>A little more <em>you.</em></h2><p>Real Dreams moments, shared with care.</p></div>
          <Link className="text-button" to="/journal">Read the care journal <ArrowRight size={16} /></Link>
        </div>
        <div className="photo-film-layout">
          <div className="photo-film-player" aria-label="Animated Dreams photo story">
            <img key={moment.image} src={moment.image} alt={moment.alt} />
            <div className="film-overlay"><span className="film-brand"><img src="/images/Dreams Santary Icon without BG.png" alt="" /> DREAMS</span><span className="film-caption">{moment.title}</span><span className="film-counter">0{active + 1} <i>/</i> 0{moments.length}</span></div>
            <div className="film-controls">
              <button onClick={() => setPlaying((value) => !value)} aria-label={playing ? 'Pause photo story' : 'Play photo story'}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>
              <div className="film-dots" aria-label="Choose a photo story">{moments.map((item, index) => <button key={item.image} aria-label={`Show story ${index + 1}: ${item.title}`} aria-current={index === active ? 'true' : undefined} onClick={() => showMoment(index)} />)}</div>
              <button onClick={() => showMoment(active + 1)} aria-label="Next photo story"><ArrowRight size={17} /></button>
            </div>
            <div className={`film-progress ${playing ? 'is-playing' : ''}`} key={`${active}-${playing}`} />
          </div>
          <div className="photo-film-aside"><img src="/images/7.jpeg" alt="Dreams S/M period panties with a customer" loading="lazy" /><div><span className="eyebrow">PERSONAL CARE, YOUR WAY</span><p>Take a closer look at the collection.</p><Link className="text-button" to="/shop">Explore Dreams <ArrowRight size={15} /></Link></div></div>
        </div>
      </div>
    </section>
  );
}

function SectionHeading({ eyebrow, title, copy, link, linkLabel }) {
  return (
    <div className="section-heading">
      <div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{copy && <p>{copy}</p>}</div>
      {link && <Link className="text-button section-link" to={link}>{linkLabel || 'Discover more'} <ArrowRight size={16} /></Link>}
    </div>
  );
}

function Home({ products, onAdd, onSubmit }) {
  const [newsletterStatus, setNewsletterStatus] = useState({ kind: '', text: '' });
  const [newsletterBusy, setNewsletterBusy] = useState(false);
  usePageMeta(
    'Period & Sanitary Panties in Kenya',
    'Shop Dreams disposable period and sanitary panties in Kenya. S/M, M/L, L/XL; 10 per pack from KSh 750. Find Nairobi retailers, delivery and wholesale.',
  );
  const handleNewsletterSubmit = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setNewsletterBusy(true);
    setNewsletterStatus({ kind: '', text: '' });
    try {
      await onSubmit('/api/newsletter', {
        email: form.get('email'),
        consent: form.get('consent') === 'on',
      });
      formElement.reset();
      setNewsletterStatus({ kind: 'success', text: 'Thank you. You’re subscribed to Dreams updates.' });
    } catch (error) {
      setNewsletterStatus({ kind: 'error', text: error.message });
    } finally {
      setNewsletterBusy(false);
    }
  };
  return (
    <main id="main">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow hero-label"><span /> WOMEN’S CARE · KENYA</span>
          <h1>Dreams Period Panties<br /><em>for everyday care.</em></h1>
          <p>Dreams disposable period panties, also called sanitary panties, are available in S/M, M/L and L/XL. Each pack contains 10 individually sealed panties, with delivery across Kenya.</p>
          <div className="hero-actions"><Link to="/shop" className="button button-dark">Explore the collection <ArrowRight size={17} /></Link><Link to="/size-guide" className="button button-light">Find your size <ArrowDown size={16} /></Link></div>
          <div className="hero-note"><span className="hero-note-icon"><Heart size={16} /></span><span>Pack of 10.<br /><b>Individually sealed.</b></span></div>
        </div>
        <div className="hero-visual">
          <img src="/images/Pink Satin Period Care Portrait.png" alt="Pink satin period care portrait" fetchpriority="high" />
          <div className="hero-sticker"><span>YOUR DAY,<br />YOUR WAY</span><Heart size={18} /></div>
          <div className="hero-caption"><span>MADE FOR MOMENTS THAT MATTER</span><span>01 — DREAMS</span></div>
        </div>
        <span className="hero-number">01</span>
      </section>

      <HolidayGreetings />

      <section className="benefit-ribbon">
        <div><span>01</span><p>Comfort for<br /><b>everyday care</b></p></div>
        <div><span>02</span><p>Discreet<br /><b>leak protection</b></p></div>
        <div><span>03</span><p>10 individually<br /><b>sealed per pack</b></p></div>
        <span className="ribbon-flower">✳</span>
      </section>

      <section className="section-shell collection-section">
        <SectionHeading eyebrow="THE DREAMS COLLECTION" title={<>Protection that feels like <em>you.</em></>} copy="Disposable period panties for comfort, leak protection and peace of mind. Each pack contains 10 individually sealed panties." link="/shop" linkLabel="Shop all sizes" />
        <ProductGrid products={products} onAdd={onAdd} />
      </section>

      <section className="story-band">
        <div className="story-image"><img src="/images/20.jpeg" alt="Dreams customer holding her product" loading="lazy" /><span>MADE BY WOMEN WHO UNDERSTAND</span></div>
        <div className="story-copy"><span className="eyebrow">OUR FAMILY STORY</span><h2>Care made with <em>understanding.</em></h2><p>Dreams began with our family after we experienced leaks, stained clothes and sleepless nights. As sisters, with our parents’ support, we wanted women to feel more comfort, confidence and dignity.</p><Link className="text-button" to="/about">Read our story <ArrowRight size={16} /></Link><span className="story-sparkle">✳</span></div>
      </section>

      <section className="why-dreams-section section-shell">
        <SectionHeading eyebrow="EVERYDAY CARE" title={<>Why women choose <em>Dreams.</em></>} copy="Thoughtful protection for real life, from busy days to much-needed rest." />
        <div className="why-dreams-grid">
          {[
            ['01', 'High waist comfort', 'A soft, secure fit that stays in place and feels like it belongs to you.'],
            ['02', 'Leak protection', 'Absorbent coverage all around for heavy days and long nights.'],
            ['03', 'Feels like underwear', 'Made to feel like underwear, not like a bulky pad or diaper.'],
            ['04', 'Individually sealed', 'Each panty is sealed on its own: hygienic at home and discreet in your bag.'],
            ['05', 'Discreet protection', 'Quiet, slim and invisible under clothes. Your business stays yours.'],
            ['06', 'Care through life', 'Support from first periods to motherhood, postpartum recovery and beyond.'],
          ].map(([number, title, copy]) => <article className="why-dreams-card" key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></article>)}
        </div>
      </section>

      <DreamsPhotoFilm />

      <section className="steps-section section-shell">
        <SectionHeading eyebrow="SIMPLE BY DESIGN" title={<>Easy to wear.<br /><em>Simple to use.</em></>} copy="Made for periods, heavy-flow days and nights, postpartum bleeding and light leaks." />
        <div className="steps-grid">{[['01', 'Wear', 'Put on Dreams like normal underwear. Soft, secure and high waist.'], ['02', 'Day & night', 'Wear through your day or night, for periods and postpartum care.'], ['03', 'Remove', 'Tear gently at the side seams or simply slip it off.'], ['04', 'Dispose', 'Roll it up, wrap it securely, and put it in a bin. Do not flush.']].map(([number, title, body]) => <div className="step-card" key={number}><span>{number}</span><h3>{title}</h3><p>{body}</p><Link to="/how-it-works" aria-label={`Learn about ${title}`}><ArrowUpRight size={17} /></Link></div>)}</div>
        <Link className="text-button steps-link" to="/how-it-works">See how it works <ArrowRight size={16} /></Link>
      </section>

      <section className="guide-band">
        <div className="guide-art"><div className="guide-circle"><span>THE DREAMS<br />SIZE GUIDE</span>{' '}<span className="guide-size">S/M<br />M/L<br />L/XL</span><ArrowUpRight size={24} /></div></div>
        <div className="guide-copy"><span className="eyebrow">YOUR COMFORT, YOUR CALL</span><h2>Find the fit that feels <em>right.</em></h2><p>Compare the hip and UK dress-size guides for S/M, M/L and L/XL. Between sizes? Choose the larger size for comfort and coverage.</p><Link to="/size-guide" className="button button-dark">Find your size <ArrowRight size={16} /></Link></div>
      </section>

      <section className="real-days section-shell">
        <SectionHeading eyebrow="REAL LIFE" title={<>Made for real days<br />and <em>real nights.</em></>} />
        <div className="real-days-grid">
          <article><img src="/images/4.jpeg" alt="Dreams period panties for everyday confidence" loading="lazy" /><h3>Everyday confidence</h3><p>School runs, long shifts and full days out, with nothing to think about.</p></article>
          <article><img src="/images/9.jpeg" alt="Dreams period panties for a restful night" loading="lazy" /><h3>Rest without worry</h3><p>Sleep through the heaviest nights and wake up to clean sheets.</p></article>
          <article><img src="/images/13.jpeg" alt="Dreams period panties for postpartum care" loading="lazy" /><h3>Postpartum care</h3><p>Gentle, high-waist support through recovery, when comfort matters most.</p></article>
        </div>
      </section>

      <section className="size-quote-band">
        <span className="eyebrow">KIND WORDS</span>
        <blockquote>“I finally sleep through the night without worrying about leaks. Dreams gave me that peace back.”</blockquote>
        <p>Amina · Nairobi</p>
      </section>

      <section className="home-faq section-shell">
        <SectionHeading eyebrow="BEFORE YOU BUY" title={<>Questions, <em>answered.</em></>} copy="A few helpful details before you choose Dreams." link="/faq" linkLabel="View all FAQs" />
        <div className="home-faq-grid">{faqs.slice(0, 5).map(([question, answer]) => <details className="home-faq-item" key={question}><summary>{question}<ChevronDown size={17} /></summary><p>{answer}</p></details>)}</div>
      </section>

      <section className="journal-preview section-shell">
        <SectionHeading eyebrow="A LITTLE KNOW-HOW" title={<>The care <em>journal.</em></>} copy="Practical information for informed personal care choices." link="/journal" linkLabel="Visit the journal" />
        <div className="journal-grid">{articles.slice(0, 3).map((article, index) => <JournalCard article={article} index={index} key={article.slug} />)}</div>
      </section>

      <section className="partner-strip"><div><span className="eyebrow">RETAIL & WHOLESALE</span><h2>A good fit for your <em>shelves?</em></h2><p>We welcome pharmacies, supermarkets, retailers, distributors and women’s health partners across Kenya and East Africa. Wholesale cartons contain 24 packs.</p></div><Link to="/wholesale" className="button button-light">Wholesale enquiry <ArrowUpRight size={16} /></Link><span className="partner-flower">✳</span></section>
      <section className="where-preview"><div className="where-preview-icon"><MapPin size={22} /></div><div><span className="eyebrow">FIND DREAMS NEAR YOU</span><h2>Wondering where to <em>buy?</em></h2><p>Shop directly online, or ask us to help confirm a stockist near you.</p></div><Link className="button button-dark" to="/where-to-buy">Where to buy <ArrowRight size={16} /></Link></section>
      <section className="newsletter-strip"><div><span className="eyebrow">GENTLE REMINDERS, REAL TIPS</span><h2>Care tips and launch news.<br /><em>No noise.</em></h2><p>Occasional notes from Dreams. Unsubscribe anytime by emailing us.</p></div><form className="site-form newsletter-signup-form" onSubmit={handleNewsletterSubmit} aria-label="Newsletter sign up"><label>Email address<input name="email" type="email" autoComplete="email" required maxLength="254" placeholder="you@example.com" /></label><label className="consent-label"><input type="checkbox" name="consent" required /><span>I agree to Dreams using my email for newsletter updates, as described in the <Link to="/privacy">Privacy Policy</Link>.</span></label>{newsletterStatus.text && <p className={`form-status ${newsletterStatus.kind}`} role="status">{newsletterStatus.text}</p>}<button className="button button-dark" disabled={newsletterBusy}>{newsletterBusy ? 'Joining…' : 'Join by email'} <Mail size={16} /></button></form></section>
    </main>
  );
}

function Shop({ products, onAdd }) {
  const prices = products.map((product) => `${product.size} ${money(product.price)}`).join(', ');
  usePageMeta(
    'Shop period panties in Kenya',
    `Shop Dreams disposable period panties and sanitary panties in Kenya. Choose S/M, M/L or L/XL; each pack contains 10 individually sealed panties. Prices: ${prices} per pack. Find Nairobi stockists and delivery across Kenya.`,
  );
  return <main id="main" className="inner-page"><div className="page-hero page-hero-plum"><span className="eyebrow">THE DREAMS COLLECTION</span><h1>Dreams period panties<br /><em>for everyday care.</em></h1><p>Disposable period panties in S/M, M/L and L/XL. Each pack contains 10 individually sealed panties; prices range from KSh 750 to KSh 800 per pack.</p><span className="page-hero-number">01 / SHOP</span></div><section className="section-shell inner-collection"><div className="collection-note"><span><Sparkles size={16} /> Three sizes to explore</span><Link to="/size-guide">Need a little help? Visit our size guide <ArrowRight size={15} /></Link></div><ProductGrid products={products} onAdd={onAdd} /><div className="soft-callout"><span className="callout-icon"><Heart size={18} /></span><div><h3>Not sure where to start?</h3><p>Compare the indicative hip and UK dress-size ranges in our size guide. Between sizes? Choose the larger size for comfort and coverage.</p></div><Link className="text-button" to="/size-guide">Explore size guide <ArrowRight size={16} /></Link></div></section></main>;
}

function ProductDetail({ products, onAdd }) {
  const { slug } = useParams();
  const product = products.find((item) => item.slug === slug);
  const structuredData = useMemo(() => product ? ({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.images.map((image) => new URL(image, siteUrl).href),
    sku: product.id,
    brand: { '@type': 'Brand', name: 'Dreams' },
    offers: {
      '@type': 'Offer',
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: 'KES',
      price: Number(product.price),
    },
  }) : undefined, [product]);
  usePageMeta(
    product ? `${product.size} disposable period panties in Kenya` : 'Product details',
    product
      ? `${product.name}: disposable period and sanitary panties in size ${product.size}. Each pack contains 10 individually sealed panties and costs ${money(product.price)}. Check the size guide and delivery options.`
      : undefined,
    { noindex: !product, structuredData },
  );
  if (!product) return <NotFound />;
  return <main id="main" className="section-shell product-detail"><div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/shop">Shop</Link><span>/</span><span>{product.size}</span></div><div className="product-detail-grid"><div className="product-detail-visual"><span className="product-badge">{product.badge}</span><div className="product-detail-gallery">{product.images.map((image, index) => <img key={image} src={image} alt={`${product.alt || product.name} - view ${index + 1}`} />)}</div></div><div className="product-detail-copy"><span className="eyebrow">DREAMS · {product.size}</span><h1>{product.name}</h1><p className="product-detail-intro">{product.description}</p><div className="detail-price">{money(product.price)} <span>per pack</span></div><div className="detail-rule" /><h2>A few details</h2><ul className="detail-list">{product.details.map((detail) => <li key={detail}><Check size={16} />{detail}</li>)}</ul><p className="product-disclaimer">Every pack contains 10 individually sealed panties. Size recommendations are indicative; please see our size guide. Our team confirms availability and delivery before your order is finalized.</p><button className="button button-dark button-wide" onClick={() => onAdd(product)}>Add to bag <Plus size={17} /></button><Link className="product-help-link" to="/size-guide">Want help with sizing? <span>Visit the size guide <ArrowRight size={14} /></span></Link><Link className="product-help-link" to="/contact">Have a question? <span>Contact our team <ArrowRight size={14} /></span></Link></div></div><section className="product-care-note"><span className="eyebrow">A QUICK REMINDER</span><p>Follow the simple wear, removal and disposal steps supplied with Dreams products. Do not flush; always dispose of used panties in the trash.</p><Link to="/how-it-works" className="text-button">Learn how it works <ArrowRight size={15} /></Link></section></main>;
}

function ContentPage({ content, eyebrow = 'A LITTLE MORE ABOUT DREAMS', children, titleOverride }) {
  const title = titleOverride || content.title;
  usePageMeta(title, content.intro);
  return <main id="main" className="inner-page content-page"><section className="content-hero"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{content.intro}</p></section>{children || <section className="content-sections">{content.sections.map(([heading, body], index) => <article className="content-row" key={heading}><span className="content-row-number">0{index + 1}</span><h2>{heading}</h2><p>{body}</p></article>)}</section>}<div className="content-bottom-cta"><div><span className="eyebrow">HERE FOR YOU</span><h2>Questions? We’re happy to help.</h2></div><Link to="/contact" className="button button-dark">Get in touch <ArrowRight size={16} /></Link></div></main>;
}

function SizeGuide({ products }) {
  const [selectedSize, setSelectedSize] = useState('S/M');
  const sizeGuides = [
    { size: 'S/M', hips: '85–105 cm', dress: 'UK 8–12' },
    { size: 'M/L', hips: '100–120 cm', dress: 'UK 12–16' },
    { size: 'L/XL', hips: '115–140 cm', dress: 'UK 16–22' },
  ];
  const selectedProduct = products.find((product) => product.size === selectedSize);
  const content = {
    title: 'Find your Dreams size',
    intro: 'Tap a size to see its indicative hip and UK dress-size range. Between sizes? Choose the larger size for comfort and coverage.',
    sections: [],
  };
  return <ContentPage content={content} eyebrow="YOUR COMFORT, YOUR CALL"><section className="size-guide-table-wrap">
    <div className="size-table-heading"><div><span className="eyebrow">SIZE GUIDE</span><h2>Compare the <em>options.</em></h2></div><p>Measurements are indicative and will be confirmed against the final product specifications before launch.</p></div>
    <div className="size-selector" aria-label="Choose a size">{sizeGuides.map((guide) => <button key={guide.size} type="button" className={selectedSize === guide.size ? 'is-selected' : ''} aria-pressed={selectedSize === guide.size} onClick={() => setSelectedSize(guide.size)}>{guide.size}</button>)}</div>
    <div className="size-table-scroll"><table className="size-table"><thead><tr><th>Product size</th><th>Hip guide</th><th>Dress size guide</th><th /></tr></thead><tbody>{sizeGuides.map((guide) => {
      const product = products.find((item) => item.size === guide.size);
      return <tr key={guide.size} className={selectedSize === guide.size ? 'is-selected' : ''}><th>{guide.size}</th><td>{guide.hips}</td><td>{guide.dress}</td><td>{product && <Link to={`/products/${product.slug}`} aria-label={`Explore ${guide.size}`}><ArrowUpRight size={17} /></Link>}</td></tr>;
    })}</tbody></table></div>
    <p className="size-selection-note"><strong>{selectedSize}</strong> · {sizeGuides.find((guide) => guide.size === selectedSize)?.hips} hips · {sizeGuides.find((guide) => guide.size === selectedSize)?.dress}</p>
    <p className="size-note"><Sparkles size={15} /> Between sizes? Choose the larger size for comfort and coverage. Measurements are indicative and will be confirmed against final product specifications before launch.</p>
    {selectedProduct && <Link to={`/products/${selectedProduct.slug}`} className="button button-dark">Shop {selectedProduct.size} <ArrowRight size={16} /></Link>}
  </section></ContentPage>;
}

function FAQPage() {
  usePageMeta('Frequently asked questions', 'Find answers about Dreams period panties, available sizes, ordering, delivery and customer support.');
  return <main id="main" className="inner-page faq-page"><section className="content-hero"><span className="eyebrow">GOOD QUESTIONS, CLEAR ANSWERS</span><h1>A few things<br />you might <em>wonder.</em></h1><p>Here are answers to some of the questions we hear most often. Still curious? We’re only a message away.</p></section><section className="faq-list">{faqs.map(([question, answer], index) => <details className="faq-item" key={question}><summary><span className="faq-index">0{index + 1}</span><b>{question}</b><ChevronDown size={19} /></summary><p>{answer}</p></details>)}</section><div className="faq-contact"><div><span className="eyebrow">DIDN'T FIND YOUR ANSWER?</span><h2>We're here to help.</h2></div><Link className="button button-dark" to="/contact">Send us a note <ArrowRight size={16} /></Link></div></main>;
}

function JournalCard({ article, index }) {
  return (
    <Link className={`journal-card journal-card-${index} ${article.cardImage ? 'journal-card-featured' : ''}`} to={`/journal/${article.slug}`}>
      {article.cardImage && <img className="journal-card-image" src={article.cardImage} alt="" loading="lazy" />}
      <div className="journal-card-copy">
        <span className="journal-number">0{index + 1} / JOURNAL</span>
        <span className="eyebrow">{article.category}</span>
        <h3>{article.title}</h3>
        <p>{article.description}</p>
        <span className="journal-link">Read article <ArrowUpRight size={15} /></span>
      </div>
    </Link>
  );
}

function Journal() {
  usePageMeta('Period Care Journal', 'Practical information about menstrual hygiene, sanitary products and personal care.');
  return <main id="main" className="inner-page journal-page"><section className="page-hero page-hero-cream"><span className="eyebrow">NOTES ON PERSONAL CARE</span><h1>The Dreams<br /><em>care journal.</em></h1><p>Practical information to help you make informed choices about personal care and product use.</p><span className="page-hero-number">07 / STORIES</span></section><section className="section-shell journal-listing"><div className="journal-grid">{articles.map((article, index) => <JournalCard article={article} index={index} key={article.slug} />)}</div><p className="editorial-note">Our journal provides general educational information, not medical advice. Product packaging and qualified healthcare guidance should always take precedence.</p></section></main>;
}

function Article() {
  const { slug } = useParams();
  const article = articles.find((item) => item.slug === slug);
  const structuredData = article?.heroImage ? {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.description,
    image: new URL(article.heroImage, siteUrl).href,
    mainEntityOfPage: `${siteUrl}/journal/${article.slug}`,
    publisher: { '@type': 'Organization', name: 'Dreams Period Panties', url: siteUrl },
  } : undefined;
  usePageMeta(article?.title || 'Journal article', article?.description, {
    noindex: !article,
    socialImage: article?.heroImage,
    structuredData,
  });
  if (!article) return <NotFound />;
  const isFeatured = Boolean(article.heroImage);
  return (
    <main id="main" className={`article-page ${isFeatured ? 'article-feature-page' : ''}`}>
      <div className="article-top">
        <Link to="/journal"><ArrowLeft size={15} /> Back to journal</Link>
        <span className="eyebrow">{isFeatured ? article.readingTime : article.category}</span>
      </div>
      <article className={`article-content ${isFeatured ? 'article-feature-content' : ''}`}>
        {isFeatured ? (
          <header className="article-feature-hero">
            <div className="article-feature-copy">
              <span className="eyebrow">{article.category}</span>
              <h1>{article.title}</h1>
              <p className="article-lede">{article.description}</p>
            </div>
            <figure className="article-feature-image">
              <img src={article.heroImage} alt={article.heroAlt} />
              <figcaption>A little more ease, on your own terms.</figcaption>
            </figure>
          </header>
        ) : (
          <>
            <span className="eyebrow">THE DREAMS CARE JOURNAL</span>
            <h1>{article.title}</h1>
            <p className="article-lede">{article.description}</p>
          </>
        )}
        {article.intro && <div className="article-intro">{article.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>}
        <div className="article-rule" />
        <div className={`article-body ${isFeatured ? 'article-body-featured' : ''}`}>
          {article.sections.map((entry, index) => {
            const section = Array.isArray(entry)
              ? { heading: entry[0], paragraphs: [entry[1]] }
              : entry;
            const plainList = section.items?.some((item) => typeof item === 'string');
            return (
              <section className={section.image ? 'article-section-with-image' : ''} key={section.heading}>
                <span className="article-number">0{index + 1}</span>
                <div className="article-section-copy">
                  <h2>{section.heading}</h2>
                  {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                  {section.items && (
                    <ul className={`article-list ${plainList ? 'article-list-plain' : 'article-list-cards'}`}>
                      {section.items.map((item) => (
                        <li key={typeof item === 'string' ? item : item.title}>
                          {typeof item === 'string' ? (
                            <span>{item}</span>
                          ) : (
                            <>
                              <Check size={16} aria-hidden="true" />
                              <span><strong>{item.title}</strong> {item.body}</span>
                            </>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                {section.image && <figure className="article-section-image"><img src={section.image} alt={section.imageAlt} loading="lazy" decoding="async" /></figure>}
              </section>
            );
          })}
        </div>
        {article.cta ? (
          <aside className="article-cta">
            <div><span className="eyebrow">YOUR NEXT STEP</span><h2>{article.cta.title}</h2><p>{article.cta.copy}</p></div>
            <div className="article-cta-actions">
              <Link to="/where-to-buy" className="button button-dark">Find a stockist <ArrowRight size={16} /></Link>
              <Link to="/shop" className="button button-outline">Shop online <ArrowRight size={16} /></Link>
              <a href={whatsappLink('Hello, I would like help finding a Dreams stockist near me.')} className="button button-outline" target="_blank" rel="noreferrer">WhatsApp us <ArrowUpRight size={16} /></a>
            </div>
          </aside>
        ) : (
          <>
            <aside className="article-reminder"><Heart size={17} /><p>Questions about a Dreams product? <Link to="/contact">Our team is here to help.</Link></p></aside>
            <Link to="/shop" className="button button-dark">Explore Dreams products <ArrowRight size={16} /></Link>
          </>
        )}
      </article>
    </main>
  );
}

function Contact({ onSubmit }) {
  const [status, setStatus] = useState({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);
  const handleSubmit = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    setStatus({ kind: '', text: '' });
    const form = new FormData(event.currentTarget);
    try {
      await onSubmit('/api/inquiries', {
        type: form.get('type'),
        name: form.get('name'),
        email: form.get('email'),
        phone: form.get('phone'),
        orderNumber: form.get('orderNumber'),
        message: form.get('message'),
        consent: form.get('consent') === 'on',
      });
      formElement.reset();
      setStatus({ kind: 'success', text: 'Thank you. Your message has been received, and our team will be in touch.' });
    } catch (error) {
      setStatus({ kind: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  };
  usePageMeta('Contact Dreams customer support', 'Contact Dreams in Kenya for product, size, order, delivery and wholesale enquiries.');
  return <main id="main" className="inner-page contact-page"><section className="contact-intro"><span className="eyebrow">A REAL PERSON IS HERE</span><h1>Let’s talk.<br /><em>We’re listening.</em></h1><p>Questions about sizes, use, orders or anything else? Message us on WhatsApp or write an email. We’ll get back to you personally.</p><div className="contact-direct"><a href={whatsappLink()} target="_blank" rel="noreferrer"><MessageCircle size={18} /><span><b>WhatsApp</b>+254 722 212 212</span><ArrowUpRight size={16} /></a><a href={`mailto:${supportEmail}`}><Mail size={18} /><span><b>Email</b>{supportEmail}</span><ArrowUpRight size={16} /></a></div><div className="contact-note"><Heart size={17} /><span>Delivery timing and cost depend on location. Contact us to confirm before ordering.</span></div></section><section className="contact-form-area"><div className="form-heading"><span className="eyebrow">SEND A MESSAGE</span><h2>How can we help?</h2></div><form className="site-form" onSubmit={handleSubmit}><div className="form-two-col"><label>Your name<input name="name" autoComplete="name" required maxLength="120" placeholder="First and last name" /></label><label>Email address<input name="email" type="email" autoComplete="email" required maxLength="254" placeholder="you@example.com" /></label></div><div className="form-two-col"><label>Phone number <span>(optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength="40" placeholder="+254 ..." /></label><label>What can we help with?<select name="type" defaultValue="product"><option value="product">Product information</option><option value="sizing">Size assistance</option><option value="order">Existing order</option><option value="delivery">Delivery enquiry</option><option value="returns">Returns and refunds</option><option value="other">Something else</option></select></label></div><label>Order number <span>(if applicable)</span><input name="orderNumber" maxLength="80" placeholder="e.g. your order reference" /></label><label>Your message<textarea name="message" rows="5" required minLength="10" maxLength="3000" placeholder="Tell us a little more..." /></label><label className="consent-label"><input type="checkbox" name="consent" required /><span>I agree to Dreams using these details to respond to my enquiry, as described in the <Link to="/privacy">Privacy Policy</Link>.</span></label>{status.text && <p className={`form-status ${status.kind}`} role="status">{status.text}</p>}<button className="button button-dark" disabled={busy}>{busy ? 'Sending…' : 'Send your message'} <ArrowRight size={16} /></button></form></section></main>;
}

function Wholesale({ onSubmit }) {
  const [status, setStatus] = useState({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);
  usePageMeta(
    'Wholesale period panties Kenya',
    'Wholesale disposable period panties for retailers, stockists and distributors in Kenya and East Africa. Cartons contain 24 packs; contact Dreams for current supply, pricing and delivery details.',
  );
  const handleSubmit = async (event) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    setStatus({ kind: '', text: '' });
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await onSubmit('/api/inquiries', {
        type: 'wholesale',
        businessName: data.businessName,
        name: data.name,
        email: data.email,
        phone: data.phone,
        location: data.location,
        businessType: data.businessType,
        estimatedQuantity: data.estimatedQuantity,
        preferredProducts: data.preferredProducts,
        message: data.message,
        consent: data.consent === 'on',
      });
      formElement.reset();
      setStatus({ kind: 'success', text: 'Thank you. Your partnership enquiry has been received. Our team will be in touch.' });
    } catch (error) {
      setStatus({ kind: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  };
  return <main id="main" className="inner-page wholesale-page"><section className="page-hero page-hero-plum"><span className="eyebrow">GROW WITH DREAMS</span><h1>Let’s make room<br />for <em>good things.</em></h1><p>We welcome pharmacies, supermarkets, retailers, distributors and women’s health partners across Kenya and East Africa.</p></section><section className="section-shell wholesale-body"><div className="wholesale-copy"><span className="eyebrow">PARTNER WITH DREAMS</span><h2>A good fit for<br />your <em>business?</em></h2><p>Tell us about your business, where you’re based and what you’re looking for. Our team will get back to you with confirmed supply details.</p><ul>{['Pharmacies and supermarkets', 'Retailers and distributors', 'Women’s health partners', 'Partners across Kenya and East Africa'].map((item) => <li key={item}><Check size={16} />{item}</li>)}</ul><div className="contact-note"><Sparkles size={16} /><span>Wholesale cartons contain 24 packs. Contact us for current wholesale pricing and delivery details.</span></div></div><div className="wholesale-form-card"><span className="eyebrow">WHOLESALE ENQUIRY</span><h2>Tell us about you.</h2><form className="site-form" onSubmit={handleSubmit}><label>Business name<input name="businessName" required maxLength="160" placeholder="Your business" /></label><div className="form-two-col"><label>Contact person<input name="name" required maxLength="120" placeholder="Your name" /></label><label>Business email<input name="email" type="email" required maxLength="254" placeholder="you@business.com" /></label></div><div className="form-two-col"><label>Phone number<input name="phone" type="tel" required maxLength="40" placeholder="+254 ..." /></label><label>Business location<input name="location" required maxLength="200" placeholder="Town or county" /></label></div><div className="form-two-col"><label>Business type<select name="businessType" required defaultValue=""><option value="" disabled>Select one</option><option>Pharmacy</option><option>Supermarket</option><option>Retailer</option><option>Distributor</option><option>Women’s health partner</option><option>Other</option></select></label><label>Estimated order quantity<input name="estimatedQuantity" required maxLength="80" placeholder="Approx. packs or cartons" /></label></div><label>Products of interest<input name="preferredProducts" maxLength="200" placeholder="S/M, M/L, L/XL or all" /></label><label>Anything else? <span>(optional)</span><textarea name="message" rows="3" maxLength="2000" placeholder="Share more about your enquiry..." /></label><label className="consent-label"><input type="checkbox" name="consent" required /><span>I agree to Dreams using these details to respond to my enquiry, as described in the <Link to="/privacy">Privacy Policy</Link>.</span></label>{status.text && <p className={`form-status ${status.kind}`} role="status">{status.text}</p>}<button className="button button-dark" disabled={busy}>{busy ? 'Sending…' : 'Submit partnership enquiry'} <ArrowRight size={16} /></button></form></div></section></main>;
}

function WhereToBuy() {
  const [query, setQuery] = useState('');
  const [county, setCounty] = useState('');
  const [type, setType] = useState('');
  const [showAllResults, setShowAllResults] = useState(false);
  useEffect(() => {
    setShowAllResults(false);
  }, [query, county, type]);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredStockists = stockists.filter((stockist) => {
    const matchesQuery = !normalizedQuery
      || `${stockist.name} ${stockist.county} ${stockist.town} ${stockist.type}`.toLocaleLowerCase().includes(normalizedQuery);
    const matchesCounty = !county || stockist.county === county;
    const matchesType = !type || stockist.type === type;
    return matchesQuery && matchesCounty && matchesType;
  });
  const visibleStockists = county || showAllResults ? filteredStockists : filteredStockists.slice(0, 6);
  const groupedStockists = visibleStockists.reduce((groups, stockist) => {
    const groupKey = `${stockist.county}|${stockist.town}`;
    if (!groups[groupKey]) groups[groupKey] = { county: stockist.county, town: stockist.town, network: stockist.network, outlets: [] };
    groups[groupKey].outlets.push(stockist);
    return groups;
  }, {});
  const hasFilters = Boolean(query || county || type);
  const countyCounts = stockistCounties.map((item) => ({
    name: item,
    count: retailStockists.filter((stockist) => stockist.county === item).length,
  }));
  const clearFilters = () => {
    setQuery('');
    setCounty('');
    setType('');
    setShowAllResults(false);
  };
  usePageMeta(
    'Where to buy period panties in Kenya',
    'Find Dreams period panty stockists in Nairobi and across Kenya. Search retailers by county, town or outlet, and confirm availability before visiting. Online delivery is available across Kenya.',
  );
  return <main id="main" className="where-to-buy-page">
    <section className="shop-first-hero">
      <div className="shop-first-copy">
        <span className="eyebrow"><span className="shop-first-dot" /> SHOP DIRECT FROM DREAMS</span>
        <h1>Find Dreams period panties <em>near you.</em></h1>
        <p>Shop Dreams disposable period panties online or search listed retailers in Nairobi and across Kenya. Check stock with the retailer before visiting.</p>
        <div className="shop-first-actions">
          <Link className="button button-dark" to="/shop">Shop Dreams online <ArrowRight size={17} /></Link>
          <a className="shop-first-find" href="#stockist-finder">Rather shop nearby? <span>Find a stockist <ArrowDown size={14} /></span></a>
        </div>
        <div className="shop-first-note"><span>10</span><p>individually sealed panties in every pack</p></div>
      </div>
      <div className="shop-first-image">
        <img src="/images/12.jpeg" alt="Dreams customers holding period panty packs" />
        <span className="shop-first-image-caption"><Sparkles size={14} /> Period Protection reimagined</span>
      </div>
    </section>
    <section className="stockist-network section-shell" aria-label="Dreams distribution network">
      <div><span className="network-number">{stockistCounties.length}</span><span className="network-label">counties</span></div>
      <span className="network-divider" aria-hidden="true" />
      <div><span className="network-number">{retailStockists.length}</span><span className="network-label">retail stockists</span></div>
      <span className="network-divider" aria-hidden="true" />
      <div><span className="network-number">{defweLocations.length}</span><span className="network-label">DEFWE locations</span></div>
    </section>
    <section className="stockist-directory section-shell" id="stockist-finder" aria-labelledby="stockist-directory-title">
      <div className="stockist-directory-heading">
        <div><span className="eyebrow">SHOP IN PERSON</span><h2 id="stockist-directory-title">Find a shop <em>nearby.</em></h2></div>
        <p>Search by name, or tap a county to see nearby locations.</p>
      </div>
      <form className="stockist-search" role="search" onSubmit={(event) => event.preventDefault()}>
        <Search size={19} aria-hidden="true" />
        <label className="sr-only" htmlFor="stockist-search">Search by shop, town or county</label>
        <input id="stockist-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Town, county or shop name" />
        {query && <button className="stockist-search-clear" type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={17} /></button>}
      </form>
      {hasFilters && <label className="stockist-active-county">County
        <select aria-label="Filter by county" value={county} onChange={(event) => setCounty(event.target.value)}>
          <option value="">All counties &amp; networks</option>
          {stockistCounties.map((item) => <option key={item} value={item}>{item}</option>)}
          <option value="DEFWE network">DEFWE network</option>
        </select>
      </label>}
      <div className="stockist-type-filters" role="group" aria-label="Filter by outlet type">
        {[['', 'All'], ['Baby Shop', 'Baby shops'], ['Supermarket', 'Supermarkets'], ['Textile Shop', 'Textile shops']].map(([value, label]) => (
          <button key={label} type="button" className={type === value ? 'is-selected' : ''} aria-pressed={type === value} onClick={() => setType(value)}>{label}</button>
        ))}
      </div>
      {!hasFilters && <div className="county-picker">
        {countyCounts.map(({ name, count }) => <button key={name} type="button" className={county === name ? 'is-selected' : ''} aria-pressed={county === name} onClick={() => setCounty((current) => current === name ? '' : name)}><span>{name.replace(' County', '')}</span><small>{count} {count === 1 ? 'shop' : 'shops'}</small><ArrowRight size={14} /></button>)}
        <button type="button" className={county === 'DEFWE network' ? 'is-selected county-picker-defwe' : 'county-picker-defwe'} aria-pressed={county === 'DEFWE network'} onClick={() => setCounty((current) => current === 'DEFWE network' ? '' : 'DEFWE network')}><span>DEFWE network</span><small>{defweLocations.length} locations</small><ArrowRight size={14} /></button>
      </div>}
      {hasFilters && <div className="stockist-results">
        <div className="stockist-results-heading"><p aria-live="polite">{filteredStockists.length ? <><b>{filteredStockists.length}</b> {filteredStockists.length === 1 ? 'match' : 'matches'}{county && county !== 'DEFWE network' ? ` in ${county.replace(' County', '')}` : ''}</> : 'No matches found'}</p><button type="button" onClick={clearFilters}>Clear filters <X size={14} /></button></div>
        {Object.keys(groupedStockists).length ? <div className="stockist-results-list">
          {Object.values(groupedStockists).map((group) => (
            <section className="stockist-result-town" key={`${group.county}|${group.town}`} aria-label={`${group.town}, ${group.county}`}>
              <div className="stockist-result-town-heading"><MapPin size={15} /><h3>{group.town}</h3><span>{group.network === 'DEFWE' ? 'DEFWE' : group.county.replace(' County', '')}</span></div>
              <div className="stockist-result-outlets">
                {group.outlets.map((stockist, index) => <article className="stockist-result-outlet" key={`${group.county}|${stockist.name}|${index}`}><span className="stockist-result-outlet-icon"><Store size={16} /></span><div><h4>{stockist.name}</h4><span>{stockist.type}</span></div></article>)}
              </div>
            </section>
          ))}
          {!county && !showAllResults && filteredStockists.length > visibleStockists.length && <button className="stockist-show-more" type="button" onClick={() => setShowAllResults(true)}>Show all {filteredStockists.length} matches <ArrowDown size={15} /></button>}
        </div> : <div className="stockist-no-results"><p>Try a different shop name, town or county.</p><button type="button" onClick={clearFilters}>See all counties</button></div>}
      </div>}
    </section>
    <section className="stockist-partner">
      <div><span className="eyebrow">GROW WITH DREAMS</span><h2>Would you like to become a <em>stockist?</em></h2><p>We’d love to hear from retailers, baby shops, supermarkets and textile stores across Kenya.</p></div>
      <a className="button button-light" href={whatsappLink('Hello, I found Dreams through your website and am interested in becoming a stockist.')} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Chat with us on WhatsApp <ArrowUpRight size={16} /></a>
    </section>
  </main>;
}

function Cart({ cart, products, setQuantity, remove, onSubmit }) {
  const [status, setStatus] = useState({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutKey, setCheckoutKey] = useState(getCheckoutKey);
  const [deliveryZone, setDeliveryZone] = useState('');
  const [alternateRecipient, setAlternateRecipient] = useState(false);
  const cartItems = useMemo(() => cart.map((item) => ({ ...item, product: products.find((product) => product.id === item.id) })).filter((item) => item.product), [cart, products]);
  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const selectedDeliveryOption = deliveryOptions.find((option) => option.value === deliveryZone);
  const deliveryFee = selectedDeliveryOption?.fee;
  const total = deliveryFee === undefined ? null : subtotal + deliveryFee;
  usePageMeta('Your shopping bag', 'Review the Dreams period panty packs in your bag before placing an order.', { noindex: true });
  useEffect(() => {
    if (!checkoutOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !busy) setCheckoutOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.classList.add('checkout-is-open');
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.classList.remove('checkout-is-open');
    };
  }, [checkoutOpen, busy]);
  useEffect(() => {
    if (!order || order.paymentStatus !== 'pending') return undefined;
    let active = true;
    const checkPayment = async () => {
      try {
        const response = await fetch(apiUrl(`/api/payments/${encodeURIComponent(order.orderNumber)}`), { cache: 'no-store' });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'Payment status is unavailable.');
        if (active) {
          setOrder((current) => current?.orderNumber === result.orderNumber
            ? { ...current, ...result }
            : current);
        }
      } catch {
        if (active) {
          setStatus({
            kind: 'error',
            text: 'We could not check the payment status just now. Keep this page open while we try again.',
          });
        }
      }
    };
    const timer = window.setInterval(() => { void checkPayment(); }, 4000);
    void checkPayment();
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [order?.orderNumber, order?.paymentStatus]);
  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus({ kind: '', text: '' });
    const data = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const result = await onSubmit('/api/orders', {
        checkoutKey,
        customer: { name: data.name, email: data.email, phone: data.phone },
        deliveryZone: data.deliveryZone,
        deliveryCounty: data.deliveryCounty,
        deliveryTown: data.deliveryTown,
        deliveryArea: data.deliveryArea,
        deliveryLandmark: data.deliveryLandmark,
        deliveryNotes: data.deliveryNotes,
        recipientName: alternateRecipient ? data.recipientName : '',
        recipientPhone: alternateRecipient ? data.recipientPhone : '',
        consent: data.consent === 'on',
        items: cartItems.map(({ product, quantity }) => ({ productId: product.id, quantity })),
      });
      setCheckoutKey(createCheckoutKey());
      setOrder(result);
      setStatus({
        kind: 'success',
        text: result.message || `M-Pesa payment requested for order ${result.orderNumber}.`,
      });
      cartItems.forEach(({ id }) => remove(id));
      setCheckoutOpen(false);
    } catch (error) {
      if (error.retryWithNewKey) setCheckoutKey(createCheckoutKey());
      setStatus({ kind: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  };
  if (order) {
    const paymentComplete = order.paymentStatus === 'completed';
    const paymentFailed = order.paymentStatus === 'failed';
    const paymentCancelled = order.paymentStatus === 'cancelled';
    return <main id="main" className="checkout-success">
      <div className="success-icon">{paymentComplete ? <Check size={31} /> : <ShoppingBag size={27} />}</div>
      <span className="eyebrow">{paymentComplete ? 'PAYMENT CONFIRMED' : paymentCancelled ? 'ORDER CANCELLED' : paymentFailed ? 'PAYMENT NOT COMPLETED' : 'WAITING FOR M-PESA'}</span>
      <h1>{paymentComplete
        ? <>Thank you,<br /><em>payment received.</em></>
        : paymentCancelled
          ? <>Order<br /><em>cancelled.</em></>
          : paymentFailed
            ? <>Payment<br /><em>not completed.</em></>
            : <>Check your<br /><em>phone.</em></>}</h1>
      <p>{paymentComplete
        ? `Your M-Pesa payment for order ${order.orderNumber} has been verified.`
        : paymentCancelled
          ? `The M-Pesa prompt for order ${order.orderNumber} was cancelled, so the payment could not be completed.`
          : paymentFailed
            ? `Payment for order ${order.orderNumber} could not be completed. This may happen if the PIN was incorrect or the prompt was cancelled.`
            : order.message || `We sent an M-Pesa STK prompt to ${order.phone}. Enter your M-Pesa PIN on your phone. This page will update when the payment is verified.`}</p>
      {order.transactionReceipt && <p className="success-payment-note">M-Pesa receipt: <strong>{order.transactionReceipt}</strong></p>}
      {order.products?.length > 0 && <div className="checkout-order-lines" aria-label="Order items">
        {order.products.map((product) => <div className="checkout-order-line" key={`${product.name}-${product.size}`}>
          <span>{product.name} · {product.size} × {product.quantity}<small>{money(product.unitPrice)} each</small></span>
          <strong>{money(product.lineTotal)}</strong>
        </div>)}
      </div>}
      {order.subtotal !== undefined && <div className="checkout-receipt-summary">
        <p><span>Products subtotal</span><strong>{money(order.subtotal)}</strong></p>
        {order.discountAmount > 0 && <p className="receipt-discount"><span>First-order discount (7%)</span><strong>−{money(order.discountAmount)}</strong></p>}
        <p><span>Delivery</span><strong>{order.deliveryFee ? money(order.deliveryFee) : 'Free'}</strong></p>
        <p className="receipt-total"><span>Total</span><strong>{money(order.total)}</strong></p>
      </div>}
      {paymentComplete && <p className="success-payment-note">Expected delivery: 1–2 business days.</p>}
      {(paymentFailed || paymentCancelled) && <p className="success-payment-note">
        Please contact Dreams Support and quote this order reference: <a href={`mailto:${supportEmail}?subject=${encodeURIComponent(`Payment help for ${order.orderNumber}`)}`}>{supportEmail}</a>.
      </p>}
      {!paymentComplete && !paymentFailed && !paymentCancelled && status.kind === 'error' && status.text && <p className="form-status error" role="status">{status.text}</p>}
      <p className="success-payment-note">Order reference: <strong>{order.orderNumber}</strong></p>
      {paymentFailed || paymentCancelled
        ? <a href={`mailto:${supportEmail}?subject=${encodeURIComponent(`Payment help for ${order.orderNumber}`)}`} className="button button-dark">Contact Dreams Support <Mail size={16} /></a>
        : <Link to="/shop" className="button button-dark">Continue exploring <ArrowRight size={16} /></Link>}
    </main>;
  }
  if (!cartItems.length) return <main id="main" className="empty-cart"><span className="eyebrow">YOUR DREAMS BAG</span><div className="empty-bag-icon"><ShoppingBag size={26} /></div><h1>A little room<br />for <em>something good.</em></h1><p>Your bag is waiting for the right fit.</p><Link to="/shop" className="button button-dark">Explore the collection <ArrowRight size={16} /></Link></main>;
  return <main id="main" className="cart-page section-shell">
    <div className="cart-heading"><span className="eyebrow">YOUR DREAMS BAG</span><h1>A few good things,<br /><em>chosen by you.</em></h1><Link to="/shop" className="cart-back-link"><ArrowLeft size={15} /> Keep shopping</Link></div>
    <div className="cart-layout">
      <section className="cart-items" aria-label="Items in your bag">
        <div className="cart-section-top"><h2>Your bag <span>{cartCountLabel(cartItems.reduce((sum, item) => sum + item.quantity, 0))}</span></h2><Link to="/shop">Add another <ArrowRight size={14} /></Link></div>
        {cartItems.map(({ product, quantity }, index) => <article className="cart-line" key={product.id}>
          <Link to={`/products/${product.slug}`} className="cart-line-image"><img src={product.image} alt={product.alt || product.name} /></Link>
          <div className="cart-line-info"><span className="eyebrow">SIZE {product.size}</span><h3><Link to={`/products/${product.slug}`}>{product.name}</Link></h3><span className="cart-unit-price">{money(product.price)} <span>/ pack</span></span><div className="quantity-picker" aria-label={`${product.size} pack quantity`}><button type="button" onClick={() => setQuantity(product.id, quantity - 1)} disabled={quantity <= 1} aria-label={`Decrease ${product.size} quantity`}><Minus size={14} /></button><span aria-live="polite">{quantity}</span><button type="button" onClick={() => setQuantity(product.id, quantity + 1)} disabled={quantity >= 25} aria-label={`Increase ${product.size} quantity${quantity >= 25 ? ', maximum reached' : ''}`}><Plus size={14} /></button></div><span className="quantity-limit-note">Maximum 25 packs per size</span></div>
          <div className="cart-line-total"><b>{money(product.price * quantity)}</b><button onClick={() => remove(product.id)} aria-label={`Remove ${product.size} from bag`}><X size={16} /><span>Remove</span></button></div>
          <span className="cart-item-index">0{index + 1}</span>
        </article>)}
      </section>
      <aside className="checkout-card">
        <span className="eyebrow">YOUR ORDER</span><h2>Order <em>summary.</em></h2>
        <div className="checkout-total"><span>Subtotal · {cartItems.reduce((sum, item) => sum + item.quantity, 0)} {cartItems.reduce((sum, item) => sum + item.quantity, 0) === 1 ? 'pack' : 'packs'}</span><strong>{money(subtotal)}</strong></div>
        <p className="delivery-estimate">Choose your delivery zone at checkout to see the delivery fee and full total before paying.</p>
        <button className="button button-dark button-wide checkout-open-button" onClick={() => { setStatus({ kind: '', text: '' }); setCheckoutOpen(true); }}>Continue to checkout <ArrowRight size={17} /></button>
        <div className="checkout-reassurance"><Check size={15} /><span>Approve payment securely on your phone.</span></div>
      </aside>
    </div>
    {checkoutOpen && <div className="checkout-backdrop" onKeyDown={(event) => { if (event.key === 'Escape' && !busy) { event.stopPropagation(); setCheckoutOpen(false); } }} onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setCheckoutOpen(false); }}>
      <section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-dialog-title">
        <div className="checkout-modal-header"><div><span className="eyebrow">ONE LAST STEP</span><h2 id="checkout-dialog-title">Where should we <em>reach you?</em></h2></div><button className="checkout-close" onClick={() => setCheckoutOpen(false)} disabled={busy} aria-label="Close checkout"><X size={20} /></button></div>
        <p className="checkout-modal-note">Review your items and delivery charge below. M-Pesa will request the final total after any eligible first-order discount; check the amount on your phone before approving. Delivery takes 1–2 business days.</p>
        <div className="checkout-order-lines" aria-label="Items in your order">
          {cartItems.map(({ product, quantity }) => <div className="checkout-order-line" key={product.id}>
            <span>{product.name} · {product.size} × {quantity} <small>{money(product.price)} each</small></span>
            <strong>{money(product.price * quantity)}</strong>
          </div>)}
        </div>
        <div className="checkout-receipt-summary">
          <p><span>Products subtotal</span><strong>{money(subtotal)}</strong></p>
          <p><span>Delivery {selectedDeliveryOption ? `· ${selectedDeliveryOption.label}` : ''}</span><strong>{deliveryFee === undefined ? 'Choose zone' : deliveryFee ? money(deliveryFee) : 'Free'}</strong></p>
          <p className="checkout-promo-note">Your 7% first-order offer is applied automatically when you use the email address or phone number you subscribed with.</p>
          <p className="receipt-total"><span>Estimated total before offer</span><strong>{total === null ? 'Choose delivery zone' : money(total)}</strong></p>
        </div>
        <form className="site-form checkout-form" onSubmit={handleSubmit}>
          <label>Full name<input name="name" autoComplete="name" autoFocus required maxLength="120" placeholder="Your name" /></label>
          <div className="form-two-col"><label>Email address<input name="email" type="email" autoComplete="email" required maxLength="254" placeholder="you@example.com" /></label><label>Phone number<input name="phone" type="tel" autoComplete="tel" required maxLength="40" placeholder="+254 ..." /></label></div>
          <label>Delivery zone<select name="deliveryZone" required value={deliveryZone} onChange={(event) => setDeliveryZone(event.target.value)}>
            <option value="" disabled>Select your delivery zone</option>
            {deliveryOptions.map((option) => <option value={option.value} key={option.value}>{option.label} · {option.fee ? money(option.fee) : 'Free'}</option>)}
          </select></label>
          {selectedDeliveryOption && <p className="checkout-zone-help">{selectedDeliveryOption.areas}</p>}
          <div className="form-two-col">
            <label>County<input name="deliveryCounty" autoComplete="address-level1" required maxLength="120" placeholder="County" /></label>
            <label>Town<input name="deliveryTown" autoComplete="address-level2" required maxLength="120" placeholder="Town or city" /></label>
          </div>
          <div className="form-two-col">
            <label>Estate or area<input name="deliveryArea" required maxLength="160" placeholder="Estate or neighbourhood" /></label>
            <label>Landmark or street<input name="deliveryLandmark" required maxLength="200" placeholder="Street, building or landmark" /></label>
          </div>
          <label>Delivery instructions <span>(optional)</span><textarea name="deliveryNotes" rows="2" maxLength="500" placeholder="Gate, floor, or other helpful directions" /></label>
          <label className="consent-label"><input type="checkbox" checked={alternateRecipient} onChange={(event) => setAlternateRecipient(event.target.checked)} /><span>Someone else will receive this order</span></label>
          {alternateRecipient && <div className="form-two-col">
            <label>Recipient name<input name="recipientName" required maxLength="120" placeholder="Recipient’s full name" /></label>
            <label>Recipient phone<input name="recipientPhone" type="tel" required maxLength="40" placeholder="+254 ..." /></label>
          </div>}
          <label className="consent-label"><input type="checkbox" name="consent" required /><span>I agree to Dreams using my details to process this order and payment, as described in the <Link to="/privacy">Privacy Policy</Link>.</span></label>
          {status.text && <p className={`form-status ${status.kind}`} role="status">{status.text}</p>}
          <button className="button button-dark button-wide" disabled={busy || total === null}>{busy ? 'Sending M-Pesa request…' : 'Request M-Pesa prompt'} <ArrowRight size={16} /></button>
        </form>
        <p className="checkout-terms">Only the server-confirmed M-Pesa result can mark an order as paid.</p>
      </section>
    </div>}
  </main>;
}

function FirstOrderOffer({ pathname, onSubmit }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [status, setStatus] = useState({ kind: '', text: '' });
  const [subscribed, setSubscribed] = useState(() => {
    try {
      return localStorage.getItem('dreams-first-order-promo-subscribed') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (pathname === '/cart') {
      setOpen(false);
      return undefined;
    }
    try {
      if (subscribed || sessionStorage.getItem('dreams-first-order-promo-dismissed') === 'true') return undefined;
    } catch {
      if (subscribed) return undefined;
    }
    const timer = window.setTimeout(() => setOpen(true), 8000);
    return () => window.clearTimeout(timer);
  }, [pathname, subscribed]);

  useEffect(() => {
    if (!open) return undefined;
    document.body.classList.add('promo-is-open');
    return () => document.body.classList.remove('promo-is-open');
  }, [open]);

  const close = () => {
    setOpen(false);
    try {
      sessionStorage.setItem('dreams-first-order-promo-dismissed', 'true');
    } catch {
      // The popup can still be dismissed for this page session.
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setBusy(true);
    setStatus({ kind: '', text: '' });
    try {
      await onSubmit('/api/promotions/first-order', {
        email: formData.get('email'),
        phone: formData.get('phone'),
        marketingConsent: formData.get('marketingConsent') === 'on',
      });
      setComplete(true);
      setSubscribed(true);
      try {
        localStorage.setItem('dreams-first-order-promo-subscribed', 'true');
      } catch {
        // Server-side duplicate checks still protect the offer.
      }
    } catch (error) {
      setStatus({ kind: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;
  return (
    <div className="promo-backdrop" onKeyDown={(event) => { if (event.key === 'Escape' && !busy) close(); }} onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) close(); }}>
      <section className="promo-modal" role="dialog" aria-modal="true" aria-labelledby="promo-title">
        <button className="promo-close" type="button" onClick={close} disabled={busy} aria-label="Close offer"><X size={20} /></button>
        <div className="promo-image">
          <img src="/images/African%20Women.jpeg" alt="Women sharing a joyful moment" />
          <span>CARE, YOUR WAY</span>
        </div>
        <div className="promo-content">
          {complete ? <>
            <span className="eyebrow">YOU’RE ON THE LIST</span>
            <h2 id="promo-title">Your first order,<br /><em>7% less.</em></h2>
            <p>Check your inbox for confirmation. Use your subscribed email or phone at checkout and your discount will apply automatically.</p>
            <button type="button" className="button button-dark button-wide" onClick={close}>Continue shopping <ArrowRight size={16} /></button>
          </> : <>
            <span className="eyebrow">A LITTLE SOMETHING FOR YOU</span>
            <h2 id="promo-title">Get 7% off<br />your <em>first order.</em></h2>
            <p>Sign up for thoughtful notes from Dreams and your first-order discount will be applied automatically at checkout.</p>
            <form className="site-form promo-form" onSubmit={handleSubmit}>
              <label>Email address<input name="email" type="email" autoComplete="email" required maxLength="254" placeholder="you@example.com" /></label>
              <label>Phone number <span>(optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength="40" placeholder="+254 ..." /></label>
              <label className="consent-label"><input type="checkbox" name="marketingConsent" required /><span>I agree to receive marketing emails and accept the <Link to="/privacy" onClick={close}>Privacy Policy</Link>.</span></label>
              {status.text && <p className={`form-status ${status.kind}`} role="status">{status.text}</p>}
              <button className="button button-dark button-wide" disabled={busy}>{busy ? 'Signing you up…' : 'UNLOCK MY 7% DISCOUNT'} <ArrowRight size={16} /></button>
            </form>
            <p className="promo-terms">One offer per email address or phone number. Available to new customers on their first order.</p>
          </>}
        </div>
      </section>
    </div>
  );
}

function cartCountLabel(count) {
  return `${count} ${count === 1 ? 'pack' : 'packs'}`;
}

function NotFound() {
  usePageMeta('Page not found', 'The page you requested could not be found.', { noindex: true });
  return <main id="main" className="not-found"><span className="eyebrow">A LITTLE OFF TRACK</span><h1>This page took<br />a <em>different turn.</em></h1><p>Let’s get you back to something good.</p><Link to="/" className="button button-dark"><ArrowLeft size={16} /> Back home</Link></main>;
}

function App() {
  const products = initialProducts;
  const [cart, setCart] = useState([]);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [toast, setToast] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('dreams-cart') || '[]');
      setCart(Array.isArray(stored)
        ? stored.filter((item) => products.some((product) => product.id === item.id)
          && Number.isInteger(item.quantity) && item.quantity > 0)
        : []);
    } catch {
      setCart([]);
    }
    setCartLoaded(true);
  }, [products]);

  useEffect(() => {
    if (cartLoaded) localStorage.setItem('dreams-cart', JSON.stringify(cart));
  }, [cart, cartLoaded]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return undefined;

    const targets = document.querySelectorAll(
      '#main .section-heading, #main .product-card, #main .why-dreams-card, #main .step-card, #main .real-days-grid > article, #main .journal-card, #main .content-row, #main .faq-item, #main .buy-option',
    );
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });

    targets.forEach((target) => {
      target.classList.add('reveal-on-scroll');
      observer.observe(target);
    });

    return () => observer.disconnect();
  }, [location.pathname]);

  const addToCart = (product) => {
    const existingItem = cart.find((item) => item.id === product.id);
    if (existingItem?.quantity >= 25) {
      setToast(`Maximum 25 ${product.size} packs per order`);
      window.setTimeout(() => setToast(''), 2600);
      return;
    }
    setCart((items) => {
      const existing = items.find((item) => item.id === product.id);
      return existing ? items.map((item) => item.id === product.id ? { ...item, quantity: Math.min(item.quantity + 1, 25) } : item) : [...items, { id: product.id, quantity: 1 }];
    });
    setToast(`${product.size} added to your bag`);
    window.setTimeout(() => setToast(''), 2600);
  };
  const setQuantity = (id, quantity) => setCart((items) => items.map((item) => item.id === id ? { ...item, quantity: Math.max(1, Math.min(25, quantity)) } : item));
  const remove = (id) => setCart((items) => items.filter((item) => item.id !== id));
  const submit = async (path, body) => {
    const response = await fetch(apiUrl(path), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const reference = result.orderNumber ? ` Order reference: ${result.orderNumber}.` : '';
      const error = new Error(`${result.error || 'Your request could not be sent. Please try again.'}${reference}`);
      error.retryWithNewKey = result.retryWithNewKey === true;
      throw error;
    }
    return result;
  };
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (location.pathname.replace(/\/+$/, '') === '/support/inbox') return <><FestiveSplash key={location.pathname} /><SupportDashboard /></>;

  return <><FestiveSplash key={location.pathname} /><a href="#main" className="skip-link">Skip to content</a><Header cartCount={cartCount} /><Routes>
    <Route path="/" element={<Home products={products} onAdd={addToCart} onSubmit={submit} />} />
    <Route path="/shop" element={<Shop products={products} onAdd={addToCart} />} />
    <Route path="/where-to-buy" element={<WhereToBuy />} />
    <Route path="/products/:slug" element={<ProductDetail products={products} onAdd={addToCart} />} />
    <Route path="/cart" element={<Cart cart={cart} products={products} setQuantity={setQuantity} remove={remove} onSubmit={submit} />} />
    <Route path="/about" element={<ContentPage content={pageContent.about} />} />
    <Route path="/size-guide" element={<SizeGuide products={products} />} />
    <Route path="/how-it-works" element={<ContentPage content={pageContent['how-it-works']} eyebrow="PRODUCT INFORMATION" />} />
    <Route path="/period-care" element={<ContentPage content={pageContent['period-care']} />} />
    <Route path="/postpartum-care" element={<ContentPage content={pageContent['postpartum-care']} />} />
    <Route path="/delivery" element={<ContentPage content={pageContent.delivery} />} />
    <Route path="/returns" element={<ContentPage content={pageContent.returns} />} />
    <Route path="/privacy" element={<ContentPage content={pageContent.privacy} />} />
    <Route path="/terms" element={<ContentPage content={pageContent.terms} />} />
    <Route path="/faq" element={<FAQPage />} />
    <Route path="/journal" element={<Journal />} />
    <Route path="/journal/:slug" element={<Article />} />
    <Route path="/contact" element={<Contact onSubmit={submit} />} />
    <Route path="/wholesale" element={<Wholesale onSubmit={submit} />} />
    <Route path="*" element={<NotFound />} />
  </Routes><PagePhotoBand /><Footer /><FloatingWhatsApp /><SupportChatWidget /><MobileTabBar cartCount={cartCount} /><FirstOrderOffer pathname={location.pathname} onSubmit={submit} />{toast && <div className="toast" role="status"><Check size={17} /> {toast}<button onClick={() => navigate('/cart')}>View bag</button></div>}</>;
}

export default App;
