// build.js - updated June 4 2026
const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');

const POSTS_DIR = './_posts';
const POOL = [
    'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1507925921958-8a62f3d1a50d?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1484665754804-74b091211472?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1470770903676-69b98201ea1c?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1474552226712-ac0f0961a954?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1579621970588-a35d0e7ab9b6?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1493836512294-502baa1986e2?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1528892952291-009c663ce843?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1545239705-1564e58b9e4a?w=800&q=80&fit=crop',
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&q=80&fit=crop',
];

const TAG_COLORS = {
    'Legal':        'background:#EAF0EC;color:#2C3E35',
    'Financial':    'background:#EEF5E8;color:#2E6B27',
    'Co-Parenting': 'background:#E8EEFF;color:#2D4A6B',
    'Life After':   'background:#EDE5E0;color:#6B4A3A',
    'Emotional':    'background:#EDE8F8;color:#5240A8',
    'Wellness':     'background:#FFF0E8;color:#7A3D18',
};

function tag(category, fs='0.66rem', pad='4px 10px') {
    const style = TAG_COLORS[category] || 'background:#eee;color:#333';
    return `<span style="display:inline-block;font-size:${fs};font-weight:600;letter-spacing:0.07em;padding:${pad};border-radius:4px;${style}">${category.toUpperCase()}</span>`;
}

function formatDate(dateStr) {
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch(e) { return dateStr; }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

const SHARED_CSS = `<!-- Google Analytics (GA4) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-PT5NYFWVTB"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-PT5NYFWVTB');
</script>
<!-- End Google Analytics -->
<!-- End Google Analytics -->
<!-- Facebook Pixel -->
<script>
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '390212521153176');
fbq('track', 'PageView');
</script>
<noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=390212521153176&ev=PageView&noscript=1"/></noscript>
<!-- End Facebook Pixel -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&display=swap" rel="stylesheet">
<style>
:root{--g0:#EDF4F8;--g1:#CFE6F3;--g2:#9DCBE4;--g4:#6FAACB;--g5:#1A3A4F;--blue:#4a7fa5;--ink:#1A2A35;--ink-m:#4a6878;--ink-l:#6A8A9F;--bdr:#b8d6e8}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:'Cormorant Garamond',Georgia,serif;background:#fff;color:var(--ink);font-size:20px;line-height:1.8;-webkit-font-smoothing:antialiased}
img{display:block;max-width:100%}a{text-decoration:none;color:inherit}
h1,h2,h3{font-family:Georgia,serif;font-weight:400;line-height:1.2}
h1{font-size:clamp(2.2rem,4vw,3rem)}h2{font-size:clamp(1.8rem,3vw,2.5rem)}h3{font-size:1.4rem}
p{color:var(--ink-m);line-height:1.75;font-size:19px;font-family:'Cormorant Garamond',Georgia,serif}
.container{max-width:1060px;margin:0 auto;padding:0 48px}
.nav-logo-bar{background:white;width:100%;padding:14px 40px;display:flex;align-items:center;justify-content:center;position:sticky;top:0;z-index:101;border-bottom:1px solid #EDF4F8;box-sizing:border-box;}
.nav-logo{height:68px;mix-blend-mode:multiply;display:block;}
nav.nav{background:#9DCBE4;width:100%;height:52px;display:flex;align-items:center;justify-content:center;padding:0 36px;position:sticky;top:96px;z-index:99;border:none;}
nav.nav .nav-links{display:flex;gap:36px;font-size:19px;flex:1;justify-content:center;align-items:center;list-style:none;}
nav.nav .nav-links a{color:white!important;font-size:19px!important;text-decoration:none;letter-spacing:.02em;}
nav.nav .nav-links a:hover{color:rgba(255,255,255,.8)!important;}
.cta-btn{position:fixed;top:22px;right:32px;z-index:200;background:#6FAACB;color:white;font-family:'Cormorant Garamond',Georgia,serif;font-size:15px;font-weight:600;padding:10px 22px;border-radius:8px;text-decoration:none;letter-spacing:.02em;box-shadow:0 2px 8px rgba(0,0,0,.15);}
.cta-btn:hover{background:#5A9ABB;}
footer{background:#4a7fa5;padding:48px 0 28px}
.footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:48px;margin-bottom:40px}
.footer-tag{font-size:14px;color:rgba(255,255,255,0.5);line-height:1.65;max-width:260px;margin-bottom:22px}
.footer-col-title{font-size:11px;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,0.35);margin-bottom:16px}
.footer-links{list-style:none;display:flex;flex-direction:column;gap:11px}.footer-links a{font-size:14px;color:rgba(255,255,255,0.55)}.footer-links a:hover{color:white}
.footer-bottom{border-top:1px solid rgba(255,255,255,0.1);padding-top:24px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
.footer-bottom-txt{font-size:12px;color:rgba(255,255,255,0.3)}
@media(max-width:860px){.container{padding:0 28px}.footer-grid{grid-template-columns:1fr 1fr;gap:32px}}
@media(max-width:768px){.container{padding:0 24px!important}.blog-hero{padding:40px 0 32px!important}.cards-grid{grid-template-columns:1fr 1fr!important}h1{font-size:1.8rem!important}}
@media(max-width:480px){.cards-grid{grid-template-columns:1fr!important}h1{font-size:1.5rem!important}}
@media(max-width:600px){.footer-grid{grid-template-columns:1fr}}
</style>`;

const NAV = `<!-- LOGO BAR -->
<div class="nav-logo-bar">
  <a href="/"><img class="nav-logo" src="/yda-logo.png" alt="Your Divorce Angel"></a>
</div>
<!-- NAV -->
<a class="cta-btn" href="https://app.thedivorceangels.com">Get Started &rarr;</a>
<nav class="nav">
  <div class="nav-links">
    <a href="https://app.thedivorceangels.com" style="color:white;text-decoration:none;font-weight:600;font-style:italic;"><em>Your Divorce Angel</em></a>
    <a href="/blog/">Blog</a>
    <a href="/guides/">Guides</a>
    <a href="/resources/">Resources</a>
    <a href="/community/">Community</a>
  </div>
</nav>`;

const FOOTER = `<footer style="background:#4a7fa5;padding:48px 0 28px;">
  <div class="container">
    <div style="display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:48px;margin-bottom:40px;">
      <div>
        <div style="font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-size:1.4rem;color:white;margin-bottom:10px;">Divorce Angels</div>
        <p style="font-size:0.85rem;color:rgba(255,255,255,0.5);line-height:1.65;max-width:260px;">Real guidance for real people navigating one of life's hardest transitions.</p>
      </div>
      <div>
        <div style="font-size:0.7rem;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-bottom:14px;">Content</div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <a href="/blog/" style="font-size:0.85rem;color:rgba(255,255,255,0.6);">Blog</a>
          <a href="/" style="font-size:0.85rem;color:rgba(255,255,255,0.6);">Ask Angel</a>
        </div>
      </div>
      <div>
        <div style="font-size:0.7rem;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-bottom:14px;">Community</div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <a href="https://www.facebook.com/groups/3705373593017325" target="_blank" style="font-size:0.85rem;color:rgba(255,255,255,0.6);">Facebook Group</a>
          <a href="/chat" style="font-size:0.85rem;color:rgba(255,255,255,0.6);">Divorce Chat: Here for You Day or Night</a>
        </div>
      </div>
      <div>
        <div style="font-size:0.7rem;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:rgba(255,255,255,0.4);margin-bottom:14px;">Tools</div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <a href="https://app.thedivorceangels.com/" target="_blank" style="font-size:0.85rem;color:rgba(255,255,255,0.6);">Divorce Tracker</a>
        </div>
      </div>
    </div>
    <div style="border-top:1px solid rgba(255,255,255,0.1);padding-top:22px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;">
      <div style="font-size:0.74rem;color:rgba(255,255,255,0.3);">© 2026 Divorce Angels. All rights reserved.</div>
      <div style="font-size:0.74rem;color:rgba(255,255,255,0.3);">Not legal advice. Always consult a licensed attorney.</div>
    </div>
  </div>
</footer>`;



// Read all posts
const postFiles = fs.readdirSync(POSTS_DIR).filter(f => f.endsWith('.md'));
const posts = postFiles.map((file, idx) => {
    const content = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
    const { data, content: body } = matter(content);
    const rawSlug = file.replace('.md', '');
const slug = data.slug || rawSlug.replace(/^\d{4}-\d{2}-\d{2}-/, '');
   const rawCover = data.cover_image || '';
const coverImg = rawCover.startsWith('/uploads/')
  ? 'https://raw.githubusercontent.com/DivorceAngels/divorceangels-site/main/public' + rawCover
  : rawCover || POOL[idx % POOL.length];
    const excerpt = data.excerpt || body.replace(/[#*]/g, '').slice(0, 200) + '…';
    const dateFmt = formatDate(data.date);
    return { ...data, slug, cover_img: coverImg, excerpt, date_fmt: dateFmt, body, idx };
}).sort((a, b) => new Date(b.date) - new Date(a.date));

console.log(`Building ${posts.length} posts...`);

// Build individual post pages
posts.forEach((post, i) => {
    const slug = post.slug;
    if (!slug) return;
    
    const dir = `./${slug}`;
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    
    const htmlContent = marked(post.body || '');
    const related = [...posts.filter((_, j) => j !== i)].sort(() => 0.5 - Math.random()).slice(0, 3);
    const relHtml = related.length ? `
<div style="padding:52px 0;border-top:1px solid #D5E8F0;">
  <h3 style="font-family:'Cormorant Garamond',Georgia,serif;font-size:1.3rem;color:#1A2A35;margin-bottom:22px;">More articles</h3>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;">
    ${related.slice(0,3).map(p => `<a href="/${p.slug}/" style="background:white;border:1px solid #D5E8F0;border-radius:12px;overflow:hidden;display:block;transition:border-color 0.2s;box-shadow:0 2px 8px rgba(0,0,0,.04);" onmouseover="this.style.borderColor='#6FAACB'" onmouseout="this.style.borderColor='#D5E8F0'"><img src="${p.cover_img}" alt="${escapeHtml(p.title)}" style="width:100%;aspect-ratio:16/9;object-fit:cover;display:block;"><div style="padding:16px 18px;"><div style="font-size:11px;color:#6A8A9F;margin-bottom:5px;">${p.date_fmt}</div><div style="font-family:'Cormorant Garamond',Georgia,serif;font-size:1rem;color:#1A2A35;line-height:1.4;font-weight:600;">${escapeHtml(p.title)}</div></div></a>`).join('')}
  </div>
</div>` : '';

    fs.writeFileSync(`${dir}/index.html`, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${escapeHtml(post.title)} — Divorce Angels</title>
<meta name="description" content="${escapeHtml(post.excerpt.slice(0,155))}">
<meta property="og:title" content="${escapeHtml(post.title)}">
<meta property="og:image" content="${post.cover_img}">
<meta property="og:type" content="article">
<link rel="canonical" href="https://thedivorceangels.com/${slug}/">
${SHARED_CSS}
<style>
.post-hero{background:var(--g0);padding:52px 0 44px;border-bottom:1px solid var(--bdr)}
.back{font-size:0.84rem;color:var(--g4);display:inline-flex;align-items:center;gap:5px;margin-bottom:22px}
.post-title{font-size:clamp(1.8rem,3.5vw,2.8rem);color:var(--ink);margin:14px 0}
.post-body{max-width:740px;margin:0 auto;padding:52px 0 64px}
.post-body h2{font-size:1.5rem;color:var(--ink);margin:36px 0 14px}
.post-body h3{font-size:1.2rem;color:var(--ink);margin:28px 0 12px}
.post-body p{font-size:1.02rem;color:var(--ink-m);line-height:1.8;margin-bottom:20px}
.post-body ul,.post-body ol{color:var(--ink-m);padding-left:24px;margin-bottom:20px}
.post-body li{line-height:1.75;margin-bottom:6px;font-size:1.02rem}
.post-body a{color:var(--g4);text-decoration:underline}
.post-body img{border-radius:10px;margin:28px auto}
.post-body blockquote{border-left:3px solid var(--g4);padding:14px 20px;margin:28px 0;background:var(--g0);border-radius:0 8px 8px 0}
.angel-cta{background:var(--g1);border-radius:14px;padding:32px 36px;margin:48px 0;display:flex;align-items:center;justify-content:space-between;gap:24px;border:1px solid var(--bdr)}
.angel-cta h3{font-family:'Cormorant Garamond',Georgia,serif;font-size:1.25rem;color:var(--ink);margin-bottom:6px}
.angel-cta a{background:#6FAACB;color:white;font-size:0.88rem;font-weight:500;padding:12px 22px;border-radius:8px;white-space:nowrap;flex-shrink:0;text-decoration:none;}
@media(max-width:860px){.angel-cta{flex-direction:column}}
</style>
</head>
<body>
${NAV}
<div class="post-hero">
  <div class="container">
    <a href="/blog/" class="back">← Back to blog</a>
    <div style="max-width:760px;">
      ${tag(post.category || 'Wellness', '0.7rem', '4px 12px')}
      <h1 class="post-title">${escapeHtml(post.title)}</h1>
      <div style="font-size:0.82rem;color:var(--ink-l);">${post.date_fmt}</div>
    </div>
  </div>
</div>
${post.hide_cover ? '' : `<img src="${post.cover_img}" alt="${escapeHtml(post.title)}" style="width:100%;max-height:420px;object-fit:cover;display:block;">`}
<div class="container">
  <div class="post-body">
    ${htmlContent}
    <div class="angel-cta">
      <div><h3>Have a question about your situation?</h3><p style="font-size:0.88rem;margin:0;">Try <em>Your Divorce Angel</em> — available 24/7, save time, save money, reduce stress.</p></div>
      <a href="#" onclick="document.getElementById('angel-modal').style.display='flex';var i=document.getElementById('modal-input');if(i)setTimeout(function(){i.focus()},50);return false;">Ask Angel now →</a>
    </div>
  </div>
  ${relHtml}
</div>
${FOOTER}
<div id="angel-modal" style="display:none;position:fixed;bottom:90px;right:28px;z-index:1000;width:min(360px,calc(100vw - 56px));background:#3D5A73;border-radius:16px;box-shadow:0 8px 40px rgba(0,0,0,.25);flex-direction:column;overflow:hidden;max-height:500px;"><div style="padding:14px 18px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.1);"><div><div style="color:white;font-weight:600;font-size:15px;">Your Divorce Angel</div><div style="color:rgba(255,255,255,.5);font-size:12px;">Live - Ask me anything</div></div><span onclick="document.getElementById(\'angel-modal\').style.display=\'none\'" style="color:rgba(255,255,255,.5);cursor:pointer;font-size:18px;">x</span></div><div id="modal-messages" style="flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px;min-height:200px;max-height:320px;"><div style="background:rgba(255,255,255,.1);color:rgba(255,255,255,.9);font-size:15px;padding:11px 15px;border-radius:10px;line-height:1.6;">Hi, I am Angel. Ask me anything.</div></div><div style="padding:12px 16px;border-top:1px solid rgba(255,255,255,.1);display:flex;gap:8px;"><input id="modal-input" type="text" placeholder="Ask Angel anything..." onkeydown="if(event.key===\'Enter\')sendToAngel(this.value)" style="flex:1;background:rgba(255,255,255,.1);border:none;border-radius:8px;padding:10px 14px;color:white;font-size:14px;outline:none;"><button onclick="sendToAngel(document.getElementById(\'modal-input\').value)" style="background:#6FAACB;border:none;border-radius:8px;padding:10px 14px;color:white;cursor:pointer;font-size:16px;">&#x2192;</button></div></div><div onclick="var m=document.getElementById(\'angel-modal\');m.style.display=m.style.display===\'flex\'?\'none\':\'flex\'" style="position:fixed;bottom:28px;right:28px;z-index:1000;background:#3D5A73;color:white;padding:12px 22px;border-radius:50px;font-size:14px;font-weight:500;cursor:pointer;display:flex;align-items:center;gap:8px;box-shadow:0 4px 24px rgba(0,0,0,.25);"><span style="width:8px;height:8px;border-radius:50%;background:#5FC87A;display:inline-block;animation:pulse 2s infinite;"></span> &#x2726; Ask Angel</div><script>function daTrack(n,p){try{if(window.gtag)gtag(\'event\',n,p||{})}catch(e){}}(function(){var m=document.getElementById(\'angel-modal\');if(!m||!window.MutationObserver)return;var bd=document.createElement(\'div\');bd.id=\'angel-backdrop\';bd.style.cssText=\'display:none;position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(20,35,45,0.8);z-index:999;\';bd.onclick=function(){m.style.display=\'none\'};document.body.appendChild(bd);if(window.innerWidth<600){m.style.left=\'16px\';m.style.right=\'16px\';m.style.width=\'auto\';m.style.top=\'80px\';m.style.maxHeight=\'none\';var mm=document.getElementById(\'modal-messages\');if(mm)mm.style.maxHeight=\'none\';}var was=false;new MutationObserver(function(){var open=m.style.display===\'flex\';bd.style.display=open?\'block\':\'none\';if(open&&!was)daTrack(\'angel_chat_open\');was=open;}).observe(m,{attributes:true,attributeFilter:[\'style\']});})();(function(){if(/[?&]talk=1/.test(location.search)){var m=document.getElementById(\'angel-modal\');if(m){m.style.display=\'flex\';var i=document.getElementById(\'modal-input\');if(i)setTimeout(function(){i.focus()},200);}}})();function daRender(el,t){el.textContent=\'\';var re=/https:\\/\\/app\\.thedivorceangels\\.com[^\\s)]*/g,last=0,mm;while((mm=re.exec(t))){el.appendChild(document.createTextNode(t.slice(last,mm.index)));var u=mm[0].replace(/[.,!?]+$/,\'\');var a=document.createElement(\'a\');a.href=u;a.target=\'_blank\';a.rel=\'noopener\';a.textContent=u;a.style.cssText=\'color:#CFE6F3;text-decoration:underline;\';a.onclick=function(){daTrack(\'angel_app_link_click\')};el.appendChild(a);last=mm.index+u.length;}el.appendChild(document.createTextNode(t.slice(last)));}window.angelHistory=window.angelHistory||[];async function sendToAngel(q){if(!q||!q.trim())return;var n=angelHistory.filter(function(x){return x.role===\'user\'}).length+1;daTrack(n===1?\'angel_chat_start\':\'angel_chat_message\',{message_number:n});angelHistory.push({role:\'user\',content:q});if(angelHistory.length>20)angelHistory.splice(0,angelHistory.length-20);while(angelHistory.length&&angelHistory[0].role!==\'user\')angelHistory.shift();const msgs=document.getElementById(\'modal-messages\');const input=document.getElementById(\'modal-input\');input.value=\'\';const ub=document.createElement(\'div\');ub.style.cssText=\'background:#CFE6F3;color:#1A3A4F;font-size:15px;padding:11px 15px;border-radius:10px;align-self:flex-end;max-width:82%;line-height:1.6;margin-left:auto;\';ub.textContent=q;msgs.appendChild(ub);msgs.scrollTop=msgs.scrollHeight;const typing=document.createElement(\'div\');typing.style.cssText=\'background:rgba(255,255,255,.1);border-radius:10px;padding:11px 15px;font-size:15px;color:rgba(255,255,255,.6);\';typing.textContent=\'Angel is thinking...\';msgs.appendChild(typing);msgs.scrollTop=msgs.scrollHeight;try{const r=await fetch(\'/\.netlify/functions/angel\',{method:\'POST\',headers:{\'Content-Type\':\'application/json\'},body:JSON.stringify({messages:angelHistory})});const d=await r.json();typing.style.color=\'rgba(255,255,255,.9)\';daRender(typing,d.reply||d.message||\'Sorry, please try again.\');if(d.reply){angelHistory.push({role:\'assistant\',content:d.reply});}else{angelHistory.pop();}}catch(e){typing.textContent=\'Sorry, something went wrong.\';angelHistory.pop();}msgs.scrollTop=msgs.scrollHeight;}</script>
</body>
</html>`);
});

// Build blog index pages
const POSTS_PER_PAGE = 24;
const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE);
const categories = ['All', 'Legal', 'Financial', 'Co-Parenting', 'Emotional', 'Life After', 'Wellness'];

function buildBlogIndex(pagePosts, pageNum, totalPages, activeCategory = 'All') {
    const catPills = categories.map(c => {
        const href = c === 'All' ? '/blog/' : `/blog/category/${c.toLowerCase().replace(/ /g, '-').replace(/-/g, '_')}/`;
        const active = c === activeCategory ? ' active' : '';
        return `<a href="${href}" class="cat-pill${active}">${c}</a>`;
    }).join('');

    const feat = pageNum === 1 && pagePosts[0];
    const rest = pageNum === 1 ? pagePosts.slice(1) : pagePosts;

    const featHtml = feat ? `<a href="/${feat.slug}/" class="feat-card">
      <div class="feat-img"><img src="${feat.cover_img}" alt="${escapeHtml(feat.title)}" loading="lazy"></div>
      <div class="feat-body">
        <div style="margin-bottom:12px;">${tag(feat.category)}</div>
        <h2 style="font-size:1.6rem;color:var(--ink);margin-bottom:14px;line-height:1.25;">${escapeHtml(feat.title)}</h2>
        <p style="font-size:0.9rem;color:var(--ink-m);line-height:1.7;margin-bottom:20px;">${escapeHtml(feat.excerpt)}</p>
        <div style="font-size:0.75rem;color:var(--ink-l);">${feat.date_fmt}</div>
      </div>
    </a>` : '';

    const cards = rest.map(p => `<a href="/${p.slug}/" class="blog-card">
      <img src="${p.cover_img}" alt="${escapeHtml(p.title)}" loading="lazy" style="width:100%;aspect-ratio:16/9;object-fit:cover;display:block;">
      <div style="padding:18px 20px 22px;flex:1;display:flex;flex-direction:column;">
        <div style="margin-bottom:8px;">${tag(p.category)}</div>
        <h3 style="font-family:'Cormorant Garamond',Georgia,serif;font-size:1rem;font-weight:400;color:var(--ink);line-height:1.35;margin-bottom:10px;flex:1;">${escapeHtml(p.title)}</h3>
        <div style="font-size:0.72rem;color:var(--ink-l);">${p.date_fmt}</div>
      </div>
    </a>`).join('');

    const prevBtn = pageNum > 1 ? `<a href="${pageNum === 2 ? '/blog/' : `/blog/page/${pageNum-1}/`}" class="pag-btn">← Newer</a>` : '';
    const nextBtn = pageNum < totalPages ? `<a href="/blog/page/${pageNum+1}/" class="pag-btn">Older →</a>` : '';

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>Blog — Divorce Angels</title>
<link rel="canonical" href="https://thedivorceangels.com${activeCategory === 'All' ? (pageNum === 1 ? '/blog/' : `/blog/page/${pageNum}/`) : `/blog/category/${activeCategory.toLowerCase().replace(/ /g, '-').replace(/-/g, '_')}/`}">
<meta name="description" content="Expert articles on divorce — legal process, finances, emotional wellness, co-parenting, and building a new life.">
${SHARED_CSS}
<style>
.blog-hero{background:var(--g0);padding:48px 0 40px;border-bottom:1px solid var(--bdr)}
.cat-pill{font-size:0.82rem;font-weight:500;padding:8px 18px;border-radius:20px;border:1.5px solid var(--bdr);color:var(--ink-m);transition:all 0.2s}
.cat-pill:hover,.cat-pill.active{background:var(--g5);color:white;border-color:var(--g5)}
.feat-card{display:grid;grid-template-columns:1.2fr 1fr;border-radius:16px;overflow:hidden;border:1px solid var(--bdr);margin-bottom:32px;transition:box-shadow 0.2s,transform 0.2s}
.feat-card:hover{transform:translateY(-2px);box-shadow:0 12px 40px rgba(44,82,64,0.08);border-color:var(--g4)}
.feat-img{overflow:hidden}.feat-img img{width:100%;height:100%;object-fit:cover}
.feat-body{padding:40px 44px;display:flex;flex-direction:column;justify-content:center;background:white}
.cards-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-bottom:48px}
.blog-card{background:white;border:1px solid var(--bdr);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;transition:border-color 0.2s,transform 0.2s,box-shadow 0.2s}
.blog-card:hover{border-color:var(--g4);transform:translateY(-3px);box-shadow:0 12px 36px rgba(44,82,64,0.08)}
.pag{display:flex;align-items:center;justify-content:center;gap:20px;padding:20px 0 60px}
.pag-btn{font-size:0.88rem;font-weight:500;color:var(--g5);background:var(--g1);padding:10px 22px;border-radius:8px}
.pag-btn:hover{background:var(--g2)}
@media(max-width:900px){.feat-card{grid-template-columns:1fr}.cards-grid{grid-template-columns:1fr 1fr}}
@media(max-width:600px){.cards-grid{grid-template-columns:1fr}}
</style>
</head>
<body>
${NAV}
<div class="blog-hero">
  <div class="container">
    <h1 style="font-size:clamp(2rem,4vw,2.8rem);color:var(--ink);margin-bottom:12px;">Insight for every <em style="font-style:italic;color:var(--g5);">stage of the journey</em></h1>
    <p style="font-size:1rem;color:var(--ink-m);max-width:520px;">Expert articles on legal process, finances, emotional wellness, co-parenting, and building a new life.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:24px;">${catPills}</div>
  </div>
</div>
<div style="padding:56px 0 0;">
  <div class="container">
    ${featHtml}
    <div class="cards-grid">${cards}</div>
    <div class="pag">${prevBtn}<span style="font-size:0.84rem;color:var(--ink-l);">Page ${pageNum} of ${totalPages}</span>${nextBtn}</div>
  </div>
</div>
${FOOTER}
<div id="angel-modal" style="display:none;position:fixed;bottom:90px;right:28px;z-index:1000;width:min(360px,calc(100vw - 56px));background:#3D5A73;border-radius:16px;box-shadow:0 8px 40px rgba(0,0,0,.25);flex-direction:column;overflow:hidden;max-height:500px;"><div style="padding:14px 18px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.1);"><div><div style="color:white;font-weight:600;font-size:15px;">Your Divorce Angel</div><div style="color:rgba(255,255,255,.5);font-size:12px;">Live - Ask me anything</div></div><span onclick="document.getElementById(\'angel-modal\').style.display=\'none\'" style="color:rgba(255,255,255,.5);cursor:pointer;font-size:18px;">x</span></div><div id="modal-messages" style="flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px;min-height:200px;max-height:320px;"><div style="background:rgba(255,255,255,.1);color:rgba(255,255,255,.9);font-size:15px;padding:11px 15px;border-radius:10px;line-height:1.6;">Hi, I am Angel. Ask me anything.</div></div><div style="padding:12px 16px;border-top:1px solid rgba(255,255,255,.1);display:flex;gap:8px;"><input id="modal-input" type="text" placeholder="Ask Angel anything..." onkeydown="if(event.key===\'Enter\')sendToAngel(this.value)" style="flex:1;background:rgba(255,255,255,.1);border:none;border-radius:8px;padding:10px 14px;color:white;font-size:14px;outline:none;"><button onclick="sendToAngel(document.getElementById(\'modal-input\').value)" style="background:#6FAACB;border:none;border-radius:8px;padding:10px 14px;color:white;cursor:pointer;font-size:16px;">&#x2192;</button></div></div><div onclick="var m=document.getElementById(\'angel-modal\');m.style.display=m.style.display===\'flex\'?\'none\':\'flex\'" style="position:fixed;bottom:28px;right:28px;z-index:1000;background:#3D5A73;color:white;padding:12px 22px;border-radius:50px;font-size:14px;font-weight:500;cursor:pointer;display:flex;align-items:center;gap:8px;box-shadow:0 4px 24px rgba(0,0,0,.25);"><span style="width:8px;height:8px;border-radius:50%;background:#5FC87A;display:inline-block;animation:pulse 2s infinite;"></span> &#x2726; Ask Angel</div><script>function daTrack(n,p){try{if(window.gtag)gtag(\'event\',n,p||{})}catch(e){}}(function(){var m=document.getElementById(\'angel-modal\');if(!m||!window.MutationObserver)return;var bd=document.createElement(\'div\');bd.id=\'angel-backdrop\';bd.style.cssText=\'display:none;position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(20,35,45,0.8);z-index:999;\';bd.onclick=function(){m.style.display=\'none\'};document.body.appendChild(bd);if(window.innerWidth<600){m.style.left=\'16px\';m.style.right=\'16px\';m.style.width=\'auto\';m.style.top=\'80px\';m.style.maxHeight=\'none\';var mm=document.getElementById(\'modal-messages\');if(mm)mm.style.maxHeight=\'none\';}var was=false;new MutationObserver(function(){var open=m.style.display===\'flex\';bd.style.display=open?\'block\':\'none\';if(open&&!was)daTrack(\'angel_chat_open\');was=open;}).observe(m,{attributes:true,attributeFilter:[\'style\']});})();(function(){if(/[?&]talk=1/.test(location.search)){var m=document.getElementById(\'angel-modal\');if(m){m.style.display=\'flex\';var i=document.getElementById(\'modal-input\');if(i)setTimeout(function(){i.focus()},200);}}})();function daRender(el,t){el.textContent=\'\';var re=/https:\\/\\/app\\.thedivorceangels\\.com[^\\s)]*/g,last=0,mm;while((mm=re.exec(t))){el.appendChild(document.createTextNode(t.slice(last,mm.index)));var u=mm[0].replace(/[.,!?]+$/,\'\');var a=document.createElement(\'a\');a.href=u;a.target=\'_blank\';a.rel=\'noopener\';a.textContent=u;a.style.cssText=\'color:#CFE6F3;text-decoration:underline;\';a.onclick=function(){daTrack(\'angel_app_link_click\')};el.appendChild(a);last=mm.index+u.length;}el.appendChild(document.createTextNode(t.slice(last)));}window.angelHistory=window.angelHistory||[];async function sendToAngel(q){if(!q||!q.trim())return;var n=angelHistory.filter(function(x){return x.role===\'user\'}).length+1;daTrack(n===1?\'angel_chat_start\':\'angel_chat_message\',{message_number:n});angelHistory.push({role:\'user\',content:q});if(angelHistory.length>20)angelHistory.splice(0,angelHistory.length-20);while(angelHistory.length&&angelHistory[0].role!==\'user\')angelHistory.shift();const msgs=document.getElementById(\'modal-messages\');const input=document.getElementById(\'modal-input\');input.value=\'\';const ub=document.createElement(\'div\');ub.style.cssText=\'background:#CFE6F3;color:#1A3A4F;font-size:15px;padding:11px 15px;border-radius:10px;align-self:flex-end;max-width:82%;line-height:1.6;margin-left:auto;\';ub.textContent=q;msgs.appendChild(ub);msgs.scrollTop=msgs.scrollHeight;const typing=document.createElement(\'div\');typing.style.cssText=\'background:rgba(255,255,255,.1);border-radius:10px;padding:11px 15px;font-size:15px;color:rgba(255,255,255,.6);\';typing.textContent=\'Angel is thinking...\';msgs.appendChild(typing);msgs.scrollTop=msgs.scrollHeight;try{const r=await fetch(\'/\.netlify/functions/angel\',{method:\'POST\',headers:{\'Content-Type\':\'application/json\'},body:JSON.stringify({messages:angelHistory})});const d=await r.json();typing.style.color=\'rgba(255,255,255,.9)\';daRender(typing,d.reply||d.message||\'Sorry, please try again.\');if(d.reply){angelHistory.push({role:\'assistant\',content:d.reply});}else{angelHistory.pop();}}catch(e){typing.textContent=\'Sorry, something went wrong.\';angelHistory.pop();}msgs.scrollTop=msgs.scrollHeight;}</script>
</body>
</html>`;
}

// Write blog index pages
if (!fs.existsSync('./blog')) fs.mkdirSync('./blog', { recursive: true });
fs.writeFileSync('./blog/index.html', buildBlogIndex(posts.slice(0, POSTS_PER_PAGE), 1, totalPages));

for (let p = 2; p <= totalPages; p++) {
    const dir = `./blog/page/${p}`;
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const start = (p - 1) * POSTS_PER_PAGE;
    fs.writeFileSync(`${dir}/index.html`, buildBlogIndex(posts.slice(start, start + POSTS_PER_PAGE), p, totalPages));
}

// Category pages
['Legal', 'Financial', 'Co-Parenting', 'Emotional', 'Life After', 'Wellness'].forEach(cat => {
    const catPosts = posts.filter(p => p.category === cat);
    const slug = cat.toLowerCase().replace(/ /g, '-').replace(/-/g, '_');
    const dir = `./blog/category/${slug}`;
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(`${dir}/index.html`, buildBlogIndex(catPosts.slice(0, POSTS_PER_PAGE), 1, 1, cat));
});

console.log(`✓ Built ${posts.length} posts, ${totalPages} index pages, 6 category pages`);

// ── Generate latest-posts.json for homepage dynamic loading ──
const latest = posts.slice(0, 6).map(p => ({
    title: p.title,
    slug: p.slug,
    date_fmt: p.date_fmt,
    category: p.category,
    cover_img: p.cover_img,
    excerpt: p.excerpt ? p.excerpt.slice(0, 150) : ''
}));
fs.writeFileSync('./latest-posts.json', JSON.stringify(latest, null, 2));
console.log('✓ latest-posts.json written with 6 most recent posts');

// ── Homepage: write the latest 3 posts into index.html as plain HTML ──
// Crawlers (Google, Bing, ChatGPT search) see the links without running JavaScript.
// The homepage script still refreshes the grid from latest-posts.json in the browser.
(() => {
    const START = '<!-- LATEST_POSTS:START -->', END = '<!-- LATEST_POSTS:END -->';
    let home;
    try { home = fs.readFileSync('./index.html', 'utf8'); } catch (e) { return; }
    const a = home.indexOf(START), b = home.indexOf(END);
    if (a === -1 || b === -1 || b < a) { console.warn('! index.html has no LATEST_POSTS markers, skipped'); return; }
    const esc = s => String(s || '').trim().replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const BG = ['#CFE6F3', '#B8D4E8', '#D4E8D4'];
    const cards = latest.slice(0, 3).map((p, i) => {
        const img = /^https?:\/\/|^\//.test(p.cover_img || '') ? p.cover_img.replace(/["'()\\]/g, encodeURIComponent) : '';
        return `<a class="blog-card" href="/${encodeURI(p.slug || '')}/"><div class="blog-img" style="background-color:${BG[i]};${img ? `background-image:url('${img}');` : ''}"></div>` +
            `<div class="blog-body">${p.category ? `<div class="blog-tag">${esc(p.category)}</div>` : ''}<div class="blog-title">${esc(p.title)}</div><div class="blog-date">${esc(p.date_fmt)}</div></div></a>`;
    }).join('\n        ');
    fs.writeFileSync('./index.html', home.slice(0, a + START.length) + '\n        ' + cards + '\n        ' + home.slice(b));
    console.log('✓ index.html latest posts written as static HTML');
})();

// ── sitemap.xml: every published page, so search engines find the guides and posts ──
(() => {
    const path = require('path');
    const { execSync } = require('child_process');
    const SITE = 'https://thedivorceangels.com';
    const SKIP = new Set(['admin', 'node_modules', 'netlify', 'public', 'tools', 'images', 'js', 'uploads', 'category', '.git']);
    // Latest commit date per top-level folder (falls back to no date if git history is unavailable)
    const dates = {};
    try {
        let cur = null;
        execSync('git log --name-only --format=@%cs', { maxBuffer: 64 * 1024 * 1024 }).toString().split('\n').forEach(l => {
            if (l.startsWith('@')) cur = l.slice(1);
            else if (l && cur) { const top = l.split('/')[0]; if (!dates[top]) dates[top] = cur; }
        });
    } catch (e) {}
    const today = new Date().toISOString().slice(0, 10);
    const urls = [{ loc: SITE + '/', lastmod: dates['index.html'] || today }];
    fs.readdirSync('.', { withFileTypes: true }).forEach(d => {
        if (!d.isDirectory() || SKIP.has(d.name) || d.name.startsWith('.') || /[%\s]/.test(d.name)) return;
        if (!fs.existsSync(path.join(d.name, 'index.html'))) return;
        const html = fs.readFileSync(path.join(d.name, 'index.html'), 'utf8');
        if (/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html)) return;
        urls.push({ loc: `${SITE}/${encodeURI(d.name)}/`, lastmod: dates[d.name] || (d.name === 'blog' ? today : null) });
    });
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        urls.map(u => `  <url><loc>${u.loc.replace(/&/g, '&amp;')}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n') +
        '\n</urlset>\n';
    fs.writeFileSync('./sitemap.xml', xml);
    console.log(`✓ sitemap.xml written with ${urls.length} pages`);
})();

// ── IndexNow: list the pages this deploy changed, so Bing (and ChatGPT search) hear about them right away ──
// The list is written to /indexnow-urls.json. After a successful production deploy,
// netlify/functions/deploy-succeeded.js reads it and sends it to IndexNow.
(() => {
    const path = require('path');
    const { execSync } = require('child_process');
    const SITE = 'https://thedivorceangels.com';
    const matter = require('gray-matter');
    const urls = new Set();
    const prev = process.env.CACHED_COMMIT_REF, cur = process.env.COMMIT_REF;
    let changed = [];
    if (prev && cur && prev !== cur) {
        try { changed = execSync(`git diff --name-only ${prev} ${cur}`).toString().split('\n').filter(Boolean); }
        catch (e) { console.warn('! IndexNow: could not diff commits, sending the homepage only'); }
    }
    changed.forEach(f => {
        if (f === 'index.html') return urls.add(SITE + '/');
        if (f.startsWith('_posts/') && f.endsWith('.md')) {
            if (!fs.existsSync(f)) return;
            const raw = path.basename(f, '.md');
            const slug = matter(fs.readFileSync(f, 'utf8')).data.slug || raw.replace(/^\d{4}-\d{2}-\d{2}-/, '');
            urls.add(`${SITE}/${encodeURI(slug)}/`);
            urls.add(SITE + '/blog/');
            urls.add(SITE + '/');
            return;
        }
        const top = f.split('/')[0];
        if (f.includes('/') && fs.existsSync(path.join(top, 'index.html'))) {
            const html = fs.readFileSync(path.join(top, 'index.html'), 'utf8');
            if (!/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html)) urls.add(`${SITE}/${encodeURI(top)}/`);
        }
    });
    urls.add(SITE + '/');
    const list = [...urls].filter(u => !/\/(admin|node_modules|netlify|tools|js|images|public)\//.test(u)).slice(0, 10000);
    fs.writeFileSync('./indexnow-urls.json', JSON.stringify({ commit: cur || null, urls: list }, null, 2));
    console.log(`✓ indexnow-urls.json written with ${list.length} changed page(s)`);
})();
