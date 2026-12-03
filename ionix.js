/* ===========================================================
   IONIX — "Tycoon" brand effects (shared across pages)
=========================================================== */

(function () {

    var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function store(key, val) {
        try {
            if (val === undefined) return localStorage.getItem(key);
            localStorage.setItem(key, val);
        } catch (e) { return null; }
    }

    /* ---------- Day / dusk theme toggle (initial theme is set inline in <head>) ---------- */
    (function () {
        var bar = document.querySelector('.navbar .container');
        if (!bar) return;
        var root = document.documentElement;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ix-theme-btn';
        btn.innerHTML = '<span class="ix-theme-sun" aria-hidden="true"></span><span class="ix-theme-moon" aria-hidden="true"></span>';
        var meta = document.querySelector('meta[name="theme-color"]');
        function sync() {
            var dusk = root.dataset.theme === 'dusk';
            // Browser toolbar matches the header colour
            if (meta) meta.content = dusk ? '#1E163A' : '#7B6F8B';
            btn.setAttribute('aria-pressed', dusk ? 'true' : 'false');
            btn.setAttribute('aria-label', dusk ? 'Switch to day theme' : 'Switch to dusk theme');
            btn.title = dusk ? 'Day mode' : 'Dusk mode';
        }
        btn.addEventListener('click', function () {
            var dusk = root.dataset.theme !== 'dusk';
            if (dusk) root.dataset.theme = 'dusk'; else delete root.dataset.theme;
            store('ix-theme', dusk ? 'dusk' : 'day');
            sync();
            document.dispatchEvent(new Event('ix-theme'));
            if (typeof gtag === 'function') gtag('event', 'theme_toggle', { theme: dusk ? 'dusk' : 'day' });
        });
        sync();
        bar.insertBefore(btn, bar.querySelector('.nav-toggle'));
    })();

    /* ---------- Game pages: sticky "Play" bar on phones ---------- */
    (function () {
        var hero = document.querySelector('.ix-gh');
        var play = hero && hero.querySelector('.hero-actions a[href*="play.google.com"]');
        if (!play) return;
        var name = (hero.querySelector('.ix-gh-logo') || {}).alt || '';
        var icon = hero.querySelector('.ix-gh-icon');
        var bar = document.createElement('div');
        bar.className = 'ix-playbar';
        bar.setAttribute('aria-hidden', 'true');
        bar.innerHTML = (icon ? '<img src="' + icon.getAttribute('src') + '" alt="" width="44" height="44">' : '') +
            '<span class="ix-playbar-name"></span>' +
            '<a class="btn btn-green btn-small" target="_blank" rel="noopener" tabindex="-1"><img class="ui-ico" src="UIAtlas/web/google-play.webp" alt="" width="20" height="20">Play Free</a>';
        bar.querySelector('.ix-playbar-name').textContent = name;
        bar.querySelector('a').href = play.href;
        document.body.appendChild(bar);

        // Show only while both in-page Play buttons are off screen
        var targets = [hero.querySelector('.hero-actions'), document.querySelector('.ix-get-actions')].filter(Boolean);
        var onScreen = new Set();
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) { e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target); });
            var show = onScreen.size === 0;
            bar.classList.toggle('show', show);
            // Hidden bar stays out of the tab order and the accessibility tree
            bar.setAttribute('aria-hidden', show ? 'false' : 'true');
            bar.querySelector('a').tabIndex = show ? 0 : -1;
        });
        targets.forEach(function (t) { io.observe(t); });
    })();

    /* ---------- Loading screen (first homepage visit per session) ---------- */
    (function () {
        var seen = false;
        try { seen = sessionStorage.getItem('ix-booted') === '1'; } catch (e) {}
        if (REDUCED || seen || !document.getElementById('ix-world')) return;
        try { sessionStorage.setItem('ix-booted', '1'); } catch (e) {}

        var boot = document.createElement('div');
        boot.className = 'ix-boot';
        boot.setAttribute('aria-hidden', 'true');
        boot.innerHTML = '<div class="ix-boot-pct">0%</div><div class="ix-boot-bar"><i></i></div><div>Building your port…</div>';
        document.body.appendChild(boot);

        var pct = boot.querySelector('.ix-boot-pct');
        var bar = boot.querySelector('.ix-boot-bar i');
        var start = null, DURATION = 1200;

        function step(ts) {
            if (!start) start = ts;
            var t = Math.min(1, (ts - start) / DURATION);
            var v = Math.round((1 - Math.pow(1 - t, 3)) * 100);
            pct.textContent = v + '%';
            bar.style.width = v + '%';
            if (t < 1) { requestAnimationFrame(step); return; }
            setTimeout(function () {
                boot.classList.add('done');
                setTimeout(function () { boot.remove(); }, 700);
            }, 150);
        }
        requestAnimationFrame(step);

        // Safety net: never let the loader block the page
        setTimeout(function () {
            boot.classList.add('done');
            setTimeout(function () { boot.remove(); }, 700);
        }, 2600);
    })();

    /* ---------- Idle wallet: coins tick up, click for bonus ---------- */
    (function () {
        var actions = document.querySelector('.navbar .nav-actions');
        if (!actions) return;

        var RATE = 3;
        var coins = parseFloat(store('ix-coins')) || 0;

        var wallet = document.createElement('div');
        wallet.className = 'ix-wallet';
        wallet.innerHTML =
            '<button type="button" class="ix-pill ix-pill-coin" aria-label="Play coins, just for fun — click to collect a bonus" title="Just for fun — not a real currency">' +
            '<span class="ix-coin-icon" aria-hidden="true"></span><span class="ix-coin-val">0</span><span class="ix-rate">+' + RATE + '/s</span></button>' +
            '<span class="ix-pill ix-pill-gem" aria-label="Gems"><span class="ix-gem-icon" aria-hidden="true"></span><span class="ix-gem-val">0</span></span>';
        actions.parentNode.insertBefore(wallet, actions);

        var coinEl = wallet.querySelector('.ix-coin-val');
        var gemEl = wallet.querySelector('.ix-gem-val');

        function fmt(n) {
            n = Math.floor(n);
            if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
            if (n >= 1e4) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
            return n.toLocaleString();
        }

        function render() {
            coinEl.textContent = fmt(coins);
            gemEl.textContent = Math.floor(coins / 500);
        }

        function floatText(text, x, y) {
            if (REDUCED) return;
            var f = document.createElement('span');
            f.className = 'ix-float';
            f.textContent = text;
            f.style.left = x + 'px';
            f.style.top = y + 'px';
            document.body.appendChild(f);
            setTimeout(function () { f.remove(); }, 900);
        }

        window.ixAddCoins = function (n, x, y) {
            coins += n;
            render();
            store('ix-coins', String(Math.floor(coins)));
            if (x !== undefined) floatText('+' + n, x, y);
        };

        wallet.querySelector('.ix-pill-coin').addEventListener('click', function (e) {
            window.ixAddCoins(10, e.clientX, e.clientY - 10);
        });

        // Coins from the Feel Lab demo also land in the wallet
        document.addEventListener('click', function (e) {
            if (e.target.closest && e.target.closest('.demo-coin')) window.ixAddCoins(5, e.clientX, e.clientY - 20);
        });

        render();
        setInterval(function () {
            coins += RATE;
            render();
            store('ix-coins', String(Math.floor(coins)));
        }, 1000);
    })();

    /* ---------- Terminal typing (engine teaser) ---------- */
    (function () {
        var pre = document.getElementById('ix-term-out');
        if (!pre) return;
        var lines = [
            '<span class="k">$</span> ion init <span class="g">juice-king-tycoon</span>',
            '<span class="o">›</span> scaffolding scene graph ......... <span class="g">ok</span>',
            '<span class="o">›</span> compiling shaders ............... <span class="g">ok</span>',
            '<span class="o">›</span> hot-reload bridge ............... <span class="g">live</span>',
            '<span class="k">$</span> ion build --target <span class="g">web,pc,mobile</span>',
            '<span class="o">›</span> packaging builds ................ <span class="g">ok</span>',
            '<span class="g">✔ concept preview — engine in development</span> <span class="cursor"></span>'
        ];
        if (REDUCED) { pre.innerHTML = lines.join('\n'); return; }
        var started = false;
        var io = new IntersectionObserver(function (en) {
            if (!en[0].isIntersecting || started) return;
            started = true;
            var i = 0;
            (function next() {
                pre.innerHTML = lines.slice(0, i + 1).join('\n');
                i++;
                if (i < lines.length) setTimeout(next, 420);
            })();
        }, { threshold: .4 });
        io.observe(pre);
    })();

    /* ---------- Legal TOC: highlight current section ---------- */
    (function () {
        var links = document.querySelectorAll('.legal-toc a');
        if (!links.length || !('IntersectionObserver' in window)) return;
        var map = {};
        links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (!e.isIntersecting) return;
                links.forEach(function (a) { a.classList.remove('active'); });
                var a = map[e.target.id];
                if (a) a.classList.add('active');
            });
        }, { rootMargin: '-20% 0px -70% 0px' });
        Object.keys(map).forEach(function (id) {
            var s = document.getElementById(id);
            if (s) io.observe(s);
        });
    })();

    /* ---------- Featured banner: 3D tilt + art parallax ---------- */
    (function () {
        var card = document.querySelector('.ix-feature');
        if (!card || REDUCED || !window.matchMedia('(hover: hover)').matches) return;
        card.addEventListener('mousemove', function (e) {
            var r = card.getBoundingClientRect();
            var px = (e.clientX - r.left) / r.width - 0.5;
            var py = (e.clientY - r.top) / r.height - 0.5;
            card.style.transform = 'perspective(1200px) rotateX(' + (-py * 5) + 'deg) rotateY(' + (px * 5) + 'deg)';
            card.style.backgroundPosition = (100 - px * 6) + '% ' + (50 - py * 6) + '%';
        });
        card.addEventListener('mouseleave', function () {
            card.style.transform = '';
            card.style.backgroundPosition = '';
        });
    })();

    /* ---------- Fruit + coin burst on Play Store clicks ---------- */
    (function () {
        if (REDUCED) return;
        var bits = ['🍊', '🥐', '🍉', '🧁', '🍩', '🪙', '✨'];
        document.addEventListener('click', function (e) {
            var a = e.target.closest && e.target.closest('a[href*="play.google.com"]');
            if (!a) return;
            for (var i = 0; i < 14; i++) {
                var s = document.createElement('span');
                s.className = 'ix-burst';
                s.textContent = bits[i % bits.length];
                var ang = Math.random() * Math.PI * 2, d = 70 + Math.random() * 90;
                s.style.left = e.clientX + 'px';
                s.style.top = e.clientY + 'px';
                s.style.setProperty('--dx', Math.cos(ang) * d + 'px');
                s.style.setProperty('--dy', Math.sin(ang) * d - 40 + 'px');
                s.style.setProperty('--r', (Math.random() * 360 - 180) + 'deg');
                document.body.appendChild(s);
                (function (el) { setTimeout(function () { el.remove(); }, 950); })(s);
            }
        });
    })();

    /* ---------- Pop-in reveal for game showcases ---------- */
    (function () {
        var els = document.querySelectorAll('.ix-feature, .ix-game, .hero-metric');
        if (!els.length || REDUCED || !('IntersectionObserver' in window)) return;
        els.forEach(function (el, i) {
            el.classList.add('reveal');
            el.style.transitionDelay = (i % 4) * 80 + 'ms';
        });
        var io = new IntersectionObserver(function (en) {
            en.forEach(function (x) {
                if (!x.isIntersecting) return;
                x.target.classList.add('in-view');
                io.unobserve(x.target);
                setTimeout(function () { x.target.style.transitionDelay = ''; }, 900);
            });
        }, { threshold: 0.15 });
        els.forEach(function (el) { io.observe(el); });
    })();

    /* ---------- Hero: mouse parallax on the sky layers ---------- */
    (function () {
        var hero = document.querySelector('.ix-hero');
        if (!hero || REDUCED || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        var queued = false, x = 0, y = 0;
        hero.addEventListener('mousemove', function (e) {
            x = e.clientX / window.innerWidth - 0.5;
            y = e.clientY / window.innerHeight - 0.5;
            if (queued) return;
            queued = true;
            requestAnimationFrame(function () {
                queued = false;
                hero.style.setProperty('--px', x.toFixed(3));
                hero.style.setProperty('--py', y.toFixed(3));
            });
        });
    })();

    /* ---------- Shared page UI (was duplicated inline on every page) ---------- */
    var CAN_HOVER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* ---------- Mobile nav dropdown ---------- */
    (function () {
        var toggle = document.getElementById('nav-toggle');
        var dropdown = document.getElementById('nav-dropdown');
        if (!toggle || !dropdown) return;

        function closeMenu() {
            dropdown.classList.remove('open');
            toggle.setAttribute('aria-expanded', 'false');
        }
        function openMenu() {
            dropdown.classList.add('open');
            toggle.setAttribute('aria-expanded', 'true');
        }

        toggle.addEventListener('click', function (e) {
            e.stopPropagation();
            if (dropdown.classList.contains('open')) {closeMenu();} else {openMenu();}
        });
        dropdown.querySelectorAll('a').forEach(function (a) {
            a.addEventListener('click', closeMenu);
        });
        document.addEventListener('click', function (e) {
            if (!dropdown.contains(e.target) && e.target !== toggle) closeMenu();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeMenu();
        });
        window.addEventListener('resize', function () {
            if (window.innerWidth > 760) closeMenu();
        });
    })();

    /* ---------- Scroll progress bar ---------- */
    (function () {
        var bar = document.getElementById('scroll-progress-bar');
        if (!bar) return;
        function update() {
            var h = document.documentElement;
            var scrolled = h.scrollTop;
            var height = h.scrollHeight - h.clientHeight;
            var pct = height > 0 ? (scrolled / height) * 100 : 0;
            bar.style.width = pct + '%';
        }
        var queued = false;
        // Coalesce scroll events to one write per frame
        document.addEventListener('scroll', function () {
            if (queued) return;
            queued = true;
            requestAnimationFrame(function () { queued = false; update(); });
        }, {passive: true});
        update();
    })();

    /* ---------- Scroll reveal ---------- */
    (function () {
        var targets = document.querySelectorAll(
            '.section-header, .card, .project-card, .unity-card, .achievement-card, .process-card, .timeline-item, .contact-card, .social-links'
        );
        if (!targets.length) return;

        var seen = new Map();
        targets.forEach(function (el) {
            el.classList.add('reveal');
            var parent = el.parentElement;
            var count = seen.get(parent) || 0;
            el.style.transitionDelay = REDUCED ? '0ms' : Math.min(count * 90, 360) + 'ms';
            seen.set(parent, count + 1);
        });

        if (REDUCED) {
            targets.forEach(function (el) {el.classList.add('in-view');});
            return;
        }

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    io.unobserve(entry.target);
                }
            });
        }, {threshold: 0.15});
        targets.forEach(function (el) {io.observe(el);});
    })();

    /* ---------- Magnetic buttons + ripple ---------- */
    (function () {
        var buttons = document.querySelectorAll('.btn');
        buttons.forEach(function (btn) {
            if (!REDUCED && CAN_HOVER) {
                btn.addEventListener('mousemove', function (e) {
                    var r = btn.getBoundingClientRect();
                    var x = e.clientX - r.left - r.width / 2;
                    var y = e.clientY - r.top - r.height / 2;
                    btn.style.transform = 'translate(' + x * 0.18 + 'px,' + (y * 0.35 - 4) + 'px)';
                });
                btn.addEventListener('mouseleave', function () {
                    btn.style.transform = '';
                });
            }
            btn.addEventListener('click', function (e) {
                var r = btn.getBoundingClientRect();
                var ripple = document.createElement('span');
                ripple.className = 'btn-ripple';
                ripple.style.left = (e.clientX - r.left) + 'px';
                ripple.style.top = (e.clientY - r.top) + 'px';
                btn.appendChild(ripple);
                setTimeout(function () {ripple.remove();}, 650);
            });
        });
    })();

    /* ---------- 3D tilt on cards ---------- */
    (function () {
        if (REDUCED || !CAN_HOVER) return;
        var cards = document.querySelectorAll('.project-card, .skill-card, .achievement-card, .unity-card');
        cards.forEach(function (card) {
            card.addEventListener('mousemove', function (e) {
                var r = card.getBoundingClientRect();
                var px = (e.clientX - r.left) / r.width;
                var py = (e.clientY - r.top) / r.height;
                var rx = (py - 0.5) * -10;
                var ry = (px - 0.5) * 10;
                card.style.transform = 'perspective(700px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-8px)';
            });
            card.addEventListener('mouseleave', function () {
                card.style.transform = '';
            });
        });
    })();

})();
