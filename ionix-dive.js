/* ===========================================================
   IONIX — homepage dive (index.html only)
   1. Going under: pinned stage, water rises over the screen
   2. Depth meter: ALT +120 m in the sky → DEPTH −400 m at the seabed
   3. Particles: bubbles near the surface, glowing plankton in the deep
   4. Lineup carousel: 3D cards with Prev / Next, dots, swipe, arrow keys
=========================================================== */
(function () {
    'use strict';

    var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

    /* ---------- Depth: piecewise-linear between [data-depth] sections ---------- */
    var anchors = [];
    var depth = 120;

    function measure() {
        // a section "reaches" its depth when its heading is a third of the way down the screen
        var half = window.innerHeight * 0.3;
        anchors = Array.prototype.map.call(document.querySelectorAll('[data-depth]'), function (el) {
            return { y: el.getBoundingClientRect().top + window.scrollY - half, m: +el.getAttribute('data-depth') };
        }).sort(function (a, b) { return a.y - b.y; });
        if (anchors.length) anchors[0].y = 0;
    }

    function depthAt(y) {
        if (!anchors.length) return 0;
        if (y <= anchors[0].y) return anchors[0].m;
        for (var i = 1; i < anchors.length; i++) {
            var a = anchors[i - 1], b = anchors[i];
            if (y <= b.y) return a.m + (b.m - a.m) * ((y - a.y) / Math.max(1, b.y - a.y));
        }
        return anchors[anchors.length - 1].m;
    }

    var meterK = document.getElementById('dv-meter-k');
    var meterVal = document.getElementById('dv-meter-val');
    var meterFill = document.getElementById('dv-meter-fill');
    var meterZone = document.getElementById('dv-meter-z');
    // Ocean zones, named loosely after the real ones (sunlight / twilight / midnight)
    var ZONES = [[2, 'SKY'], [-8, 'SURFACE'], [-120, 'SUNLIT'], [-260, 'TWILIGHT'], [-380, 'MIDNIGHT'], [-Infinity, 'SEABED']];
    function zoneAt(m) { for (var i = 0; i < ZONES.length; i++) if (m > ZONES[i][0]) return ZONES[i][1]; return 'SEABED'; }
    var under = document.getElementById('dive-under');
    var lastShown = null;

    function update() {
        var y = window.scrollY;
        depth = depthAt(y);

        if (meterVal) {
            var m = Math.round(depth);
            if (m !== lastShown) {
                lastShown = m;
                meterK.textContent = m > 0 ? 'ALT' : 'DEPTH';
                meterVal.textContent = m > 0 ? '+' + m : m === 0 ? '0' : '−' + -m;
                if (meterZone) meterZone.textContent = zoneAt(m);
            }
            var max = document.documentElement.scrollHeight - window.innerHeight;
            meterFill.style.setProperty('--m', max > 0 ? (y / max).toFixed(4) : 0);
        }

        if (under && !REDUCED) {
            var r = under.getBoundingClientRect();
            var span = under.offsetHeight - window.innerHeight;
            var p = span > 0 ? clamp(-r.top / span, 0, 1) : 1;
            // water is already half way up when the stage pins (no empty screen), covers it by a third,
            // then the story rises in
            under.style.setProperty('--fill', (0.7 + 0.3 * clamp(p / 0.3, 0, 1)).toFixed(4));
            under.style.setProperty('--descent', p.toFixed(4));
            under.style.setProperty('--reveal', clamp((p - 0.25) / 0.25, 0, 1).toFixed(4));
        }
    }

    if (under && REDUCED) { under.style.setProperty('--fill', 1); under.style.setProperty('--reveal', 1); }

    var queued = false;
    function onScroll() {
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () { queued = false; update(); });
    }

    measure();
    update();
    document.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { measure(); onScroll(); });
    // fonts and lazy art can nudge section positions after first paint
    window.addEventListener('load', function () { measure(); update(); });

    /* ---------- Scroll reveals in the sea ---------- */
    (function () {
        if (REDUCED || !('IntersectionObserver' in window)) return;
        var groups = [
            '.dv-sea .section-header',
            '#featured-games .ix-cards, .dv-car-ctrl, .dv-all',
            '.ix-spec, #feel-lab .hero-visual',
            // buttons own their transform (hover lift, magnetic pull), so reveal their wrappers instead
            '.ix-cta .eyebrow, .ix-cta h2'
        ];
        var els = [];
        groups.forEach(function (sel) {
            Array.prototype.forEach.call(document.querySelectorAll(sel), function (el, i) {
                el.classList.add('dv-rv');
                el.style.setProperty('--rd', (i * 0.12) + 's');
                els.push(el);
            });
        });
        var io = new IntersectionObserver(function (en) {
            en.forEach(function (x) {
                if (!x.isIntersecting) return;
                x.target.classList.add('is-in');
                io.unobserve(x.target);
            });
        }, { rootMargin: '0px 0px -12% 0px' });
        els.forEach(function (el) { io.observe(el); });
    })();

    /* ---------- Echo Reef ---------- */
    (function () {
        var reef = document.querySelector('.reef-window');
        if (!reef) return;

        var wildlife = {
            ray: ['Lantern Ray', 'Two amber lights skim the coral. The ray banks, and its shadow rolls across the sand.'],
            glassbell: ['Glassbell', 'A pink bell opens in the current. Its trailing threads keep glowing long after it drifts past.'],
            starback: ['Starback Whale', 'A constellation moves against the current. Then an enormous tail lifts out of the dark.']
        };
        var records = Array.from(reef.querySelectorAll('[data-record]'));
        var signals = Array.from(reef.querySelectorAll('[data-echo]'));
        var animals = reef.querySelectorAll('[data-animal]');
        var echoes = reef.querySelector('.reef-echoes');
        var finale = reef.querySelector('.reef-finale');
        var ping = reef.querySelector('.reef-ping');
        var found = new Set();
        try {
            var saved = JSON.parse(localStorage.getItem('ix-reef-log'));
            if (Array.isArray(saved)) records.forEach(function (record) {
                if (saved.includes(record.dataset.record)) found.add(record.dataset.record);
            });
        } catch (e) { /* The log also works in memory. */ }

        function show(mode, id, heading, note) {
            reef.dataset.mode = mode;
            echoes.hidden = mode !== 'scanning';
            ping.setAttribute('aria-expanded', String(!echoes.hidden));
            ping.querySelector('span').textContent = echoes.hidden ? 'Ping sonar' : 'End scan';
            animals.forEach(function (animal) {
                animal.classList.toggle('is-visible', animal.dataset.animal === id);
            });
            records.forEach(function (record) {
                var key = record.dataset.record;
                if (!found.has(key)) return;
                if (record.disabled) {
                    record.disabled = false;
                    record.textContent = '';
                    record.style.backgroundImage = 'url("' + reef.querySelector('[data-animal="' + key + '"]').getAttribute('src') + '")';
                    record.title = 'Recall ' + wildlife[key][0];
                    record.setAttribute('aria-label', record.title);
                }
                record.setAttribute('aria-pressed', String(key === id));
            });
            reef.querySelector('#reef-count').textContent = found.size + ' / ' + records.length;
            finale.hidden = found.size < records.length;
            if (heading) {
                reef.querySelector('#reef-name').textContent = heading;
                reef.querySelector('#reef-note').textContent = note;
            }
        }

        ping.addEventListener('click', function (event) {
            if (!echoes.hidden) {
                show('idle', null, 'Listening again.', 'Send another pulse whenever you’re ready.');
                return;
            }
            show('scanning', null, 'Three echoes returned.', 'Choose a signal in the reef, current or trench.');
            if (window.ixSfx) window.ixSfx('sonar');
            if (event.detail === 0) (signals.find(function (signal) {
                return !found.has(signal.dataset.echo);
            }) || signals[0]).focus();
        });
        signals.forEach(function (signal) {
            signal.addEventListener('click', function (event) {
                var id = signal.dataset.echo;
                found.add(id);
                try { localStorage.setItem('ix-reef-log', JSON.stringify(Array.from(found))); } catch (e) { /* Private browsing. */ }
                show('sighting', id, wildlife[id][0], wildlife[id][1]);
                if (window.ixSfx) window.ixSfx('chime');
                if (event.detail === 0) ping.focus();
            });
        });
        records.forEach(function (record) {
            record.addEventListener('click', function () {
                var id = record.dataset.record;
                show('sighting', id, wildlife[id][0], wildlife[id][1]);
            });
        });
        finale.addEventListener('click', function () {
            show('finale', null, 'The reef is awake.', 'Lanterns below, stars above. All three drift into the beam together.');
            if (window.ixSfx) window.ixSfx('chime');
        });
        show('idle', null);
        reef.querySelector('.reef-deck').hidden = false;
        if (!REDUCED && 'IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                reef.classList.toggle('in-water', entries[0].isIntersecting);
            }).observe(reef);
        }
    })();

    /* ---------- Particles ---------- */
    (function () {
        var sea = document.querySelector('.dv-sea');
        var cv = document.querySelector('.dv-particles');
        if (!sea || !cv || REDUCED) return;
        var ctx = cv.getContext('2d');
        if (!ctx) return;

        var W = 0, H = 0, dpr = 1, parts = [], visible = false, raf = 0, lastT = 0, lastY = window.scrollY;

        function size() {
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            W = cv.clientWidth;
            H = cv.clientHeight;
            cv.width = Math.round(W * dpr);
            cv.height = Math.round(H * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var n = W < 760 ? 22 : 46;
            parts = [];
            for (var i = 0; i < n; i++) parts.push(spawn(Math.random() * H));
        }

        function spawn(y) {
            var bubble = Math.random() < 0.45;
            return {
                x: Math.random() * W,
                y: y,
                z: 0.35 + Math.random() * 0.65,          // nearness: size, speed, parallax
                r: bubble ? 2 + Math.random() * 5 : 1 + Math.random() * 1.8,
                v: bubble ? 18 + Math.random() * 30 : 4 + Math.random() * 8,
                ph: Math.random() * 6.28,
                b: bubble
            };
        }

        function frame(t) {
            raf = 0;
            if (!visible || document.hidden) return;
            var dt = lastT ? Math.min((t - lastT) / 1000, 0.05) : 0.016;
            lastT = t;
            var sy = window.scrollY, dy = sy - lastY;
            lastY = sy;
            var deep = clamp(-depth / 400, 0, 1);

            ctx.clearRect(0, 0, W, H);
            for (var i = 0; i < parts.length; i++) {
                var p = parts[i];
                p.y -= p.v * p.z * dt + dy * p.z * 0.35;
                p.x += Math.sin(t * 0.0012 + p.ph) * 0.25 * p.z;
                if (p.y < -20) { parts[i] = spawn(H + 10); continue; }
                if (p.y > H + 20) { parts[i] = spawn(-10); continue; }

                if (p.b) {
                    var a = (0.5 - deep * 0.3) * p.z;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r * p.z + 1, 0, 6.2832);
                    ctx.strokeStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')';
                    ctx.lineWidth = 1.2;
                    ctx.stroke();
                    ctx.fillStyle = 'rgba(255,255,255,' + (a * 0.9).toFixed(3) + ')';
                    ctx.fillRect(p.x - p.r * 0.35, p.y - p.r * 0.45, 1.4, 1.4);
                } else {
                    // plankton glows brighter the deeper you go
                    var g = (0.25 + 0.75 * deep) * (0.55 + 0.45 * Math.sin(t * 0.002 + p.ph)) * p.z;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r * (1 + deep * 0.6), 0, 6.2832);
                    ctx.fillStyle = 'rgba(170,240,255,' + g.toFixed(3) + ')';
                    ctx.shadowColor = 'rgba(120,230,255,.9)';
                    ctx.shadowBlur = 8 * deep;
                    ctx.fill();
                    ctx.shadowBlur = 0;
                }
            }
            raf = requestAnimationFrame(frame);
        }

        function start() { if (!raf && visible && !document.hidden) { lastT = 0; lastY = window.scrollY; raf = requestAnimationFrame(frame); } }

        size();
        window.addEventListener('resize', size);
        document.addEventListener('visibilitychange', start);
        new IntersectionObserver(function (en) {
            visible = en[0].isIntersecting;
            start();
        }).observe(sea);
    })();

    /* ---------- Lineup carousel ---------- */
    (function () {
        var track = document.querySelector('#featured-games .ix-cards');
        var ctrl = document.querySelector('.dv-car-ctrl');
        if (!track || !ctrl) return;
        var cards = Array.prototype.slice.call(track.querySelectorAll('.ix-card'));
        var n = cards.length;
        if (n < 2) return;

        var dotsWrap = ctrl.querySelector('.dv-dots');
        var live = document.getElementById('dv-car-live');
        var half = Math.floor(n / 2);
        var active = 0;

        function name(c) { var h = c.querySelector('h3'); return h ? h.textContent.trim() : ''; }

        var dots = cards.map(function (c, i) {
            var d = document.createElement('button');
            d.type = 'button';
            d.className = 'dv-dot';
            d.setAttribute('aria-label', 'Show ' + name(c));
            d.addEventListener('click', function () { set(i, true); });
            dotsWrap.appendChild(d);
            return d;
        });

        function set(i, announce) {
            active = (i + n) % n;
            cards.forEach(function (c, k) {
                var o = ((k - active + n + half) % n) - half;   // -half .. +half, wrapping
                var far = Math.abs(o) > 1;
                c.style.setProperty('--o', o);
                c.style.setProperty('--a', Math.abs(o));
                c.classList.toggle('is-active', o === 0);
                c.classList.toggle('is-far', far);
                if (far) c.setAttribute('tabindex', '-1'); else c.removeAttribute('tabindex');
            });
            dots.forEach(function (d, k) { d.setAttribute('aria-current', k === active ? 'true' : 'false'); });
            if (live) live.textContent = (active + 1) + ' / ' + n + ' · ' + name(cards[active]);
            if (announce && window.ixTrack) window.ixTrack('lineup_carousel', { game: name(cards[active]) });
        }

        ctrl.querySelector('.dv-prev').addEventListener('click', function () { set(active - 1, true); });
        ctrl.querySelector('.dv-next').addEventListener('click', function () { set(active + 1, true); });

        // A side card is a "bring me forward" target; only the centre card opens its link
        var swiped = false;
        cards.forEach(function (c, k) {
            c.addEventListener('click', function (e) {
                if (swiped || k !== active) { e.preventDefault(); if (!swiped) set(k, true); }
            });
            c.addEventListener('focusin', function () {
                if (k !== active && c.matches(':focus-visible')) set(k, true);
            });
        });

        track.addEventListener('keydown', function (e) {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            e.preventDefault();
            set(active + (e.key === 'ArrowRight' ? 1 : -1), true);
            cards[active].focus();
        });

        var x0 = null;
        track.addEventListener('pointerdown', function (e) { x0 = e.clientX; swiped = false; });
        track.addEventListener('pointerup', function (e) {
            if (x0 === null) return;
            var dx = e.clientX - x0;
            x0 = null;
            if (Math.abs(dx) > 40) {
                swiped = true;
                set(active + (dx < 0 ? 1 : -1), true);
                setTimeout(function () { swiped = false; }, 0);
            }
        });
        track.addEventListener('pointercancel', function () { x0 = null; });

        track.classList.add('is-carousel');
        ctrl.hidden = false;
        if (live) live.hidden = false;
        set(0, false);
    })();
})();
