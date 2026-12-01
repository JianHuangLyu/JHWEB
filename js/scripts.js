/*!
    * Start Bootstrap - SB Admin v7.0.7 (https://startbootstrap.com/template/sb-admin)
    * Copyright 2013-2023 Start Bootstrap
    * Licensed under MIT (https://github.com/StartBootstrap/startbootstrap-sb-admin/blob/master/LICENSE)
    */
const sidebarToggle = document.querySelector('#sidebarToggle');
const sidebar = document.querySelector('#layoutSidenav_nav');
const pageContent = document.querySelector('#layoutSidenav_content');
const scrim = document.querySelector('.nav-scrim');
const sidebarLinks = [...(sidebar?.querySelectorAll('.nav-link[href]:not([hidden])') ?? [])];

if (sidebarToggle && sidebar && pageContent && scrim && sidebarLinks.length) {
    setupNavigation();
}

setupViewTheme();
setupBackground();
setupVisitorCount();
setupMottoTyping();
setupJustifiedText();

function setupJustifiedText() {
    // 首頁簡介與專案說明左右對齊：多出的空間平均分到每個字（含英文字母）之間，不會集中成少數幾個大空隙。
    // 名稱後面的不換行空格改成一般空格（Mistral Small 3.1、Recall 81.7%、mAP50 86.6%），讓長詞組可以換行，
    // 否則行尾會留下大片空白；數字與單位之間的（5 分鐘、9.72 MB、512 × 512）照舊連在一起。
    // 英文詞組中的斜線（LLM/VLM、AI/ML）後面加上換行點，整組不會被推到下一行而把上一行撐開。
    // 瀏覽器不支援 text-justify: inter-character 時維持靠左（CSS 只對 .is-justified 左右對齊）
    if (!window.CSS?.supports('text-justify', 'inter-character')) return;
    const looseSpace = /(?<=[A-Za-z])\u00a0|(?<=[0-9%])\u00a0(?=[0-9])/g;
    for (const paragraph of document.querySelectorAll('.hero-intro, .project-card :is(.project-summary, .star-list p)')) {
        const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
        const nodes = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node);
        for (const node of nodes) {
            const parts = node.data.replace(looseSpace, ' ').split(/(?<=[A-Za-z]\/)(?=[A-Za-z])/);
            if (parts.length === 1) node.data = parts[0];
            else node.replaceWith(...parts.flatMap((text, index) => (index ? [document.createElement('wbr'), text] : [text])));
        }
        paragraph.classList.add('is-justified');
    }
}

function setupMottoTyping() {
    const motto = document.querySelector('.hero-motto');
    if (!motto) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches || !('IntersectionObserver' in window)) {
        motto.classList.add('is-ready');
        return;
    }

    // 螢幕報讀器直接讀完整句子；畫面上的文字逐字包成 span，未打出的字只隱藏，換行位置不會跳動
    const spoken = document.createElement('span');
    spoken.className = 'visually-hidden';
    spoken.textContent = motto.textContent;
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    visual.append(...motto.childNodes);
    const walker = document.createTreeWalker(visual, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    const chars = [];
    for (const node of textNodes) {
        node.replaceWith(...Array.from(node.data, char => {
            const span = document.createElement('span');
            span.className = 'motto-char';
            span.textContent = char;
            chars.push(span);
            return span;
        }));
    }
    motto.replaceChildren(spoken, visual);
    motto.classList.add('is-ready', 'is-typing');

    // 每個字出現的時間：中文較慢、英文較快，逗號後停頓，結尾的「...」一點一點出現
    const pauseAfter = char => (char === '，' ? 340 : char === '.' ? 260 : /[ -~]/.test(char) ? 45 : 85);
    const typeAt = [];
    let at = 0;
    for (const span of chars) {
        typeAt.push(at);
        at += pauseAfter(span.textContent);
    }
    const typed = typeAt.at(-1);
    // 一輪：停頓 → 逐字打出 → 完整停留 5–10 秒 → 倒著快速刪除 → 下一輪
    const WAIT = 800;
    const ERASE_STEP = 28;
    const erased = chars.length * ERASE_STEP;
    let phase = 'wait';
    let clock = WAIT - 250; // 第一次只等 0.25 秒就開始打字
    let hold = 0;

    function advance(dt) {
        clock += dt;
        if (phase === 'wait' && clock >= WAIT) { clock -= WAIT; phase = 'type'; }
        if (phase === 'type' && clock >= typed) { clock -= typed; phase = 'hold'; hold = 5000 + Math.random() * 5000; }
        if (phase === 'hold' && clock >= hold) { clock -= hold; phase = 'erase'; }
        if (phase === 'erase' && clock >= erased) { clock -= erased; phase = 'wait'; }
    }
    function visibleCount() {
        if (phase === 'wait') return 0;
        if (phase === 'hold') return chars.length;
        if (phase === 'erase') return chars.length - Math.floor(clock / ERASE_STEP);
        let count = 0;
        while (count < chars.length && typeAt[count] <= clock) count++;
        return count;
    }

    // 游標跟在最後一個字後面；全部刪完時停在句首。停頓與停留時閃爍，打字與刪除時恆亮
    let shown = 0;
    let caret = null;
    function render(count, idle) {
        while (shown < count) chars[shown++].classList.add('is-typed');
        while (shown > count) chars[--shown].classList.remove('is-typed');
        const holder = count ? chars[count - 1] : chars[0];
        const kind = count ? 'is-caret' : 'is-caret-start';
        if (caret !== holder || !holder.classList.contains(kind)) {
            caret?.classList.remove('is-caret', 'is-caret-start');
            holder.classList.add(kind);
            caret = holder;
        }
        motto.classList.toggle('is-idle', idle);
    }

    // 只在格言出現在畫面上時播放；分頁切到背景時瀏覽器也會暫停，回來後從原處繼續，不會一次跳完
    let started = false;
    let onScreen = false;
    let running = false;
    let last = 0;
    // 不在每一幀讀 motion.matches：Chrome 讀取時會先更新狀態，之後就不會再送出 change 事件
    let reduced = false;
    function tick(now) {
        if (!onScreen || reduced) {
            running = false;
            return;
        }
        advance(last ? Math.min(now - last, 100) : 0);
        last = now;
        render(visibleCount(), phase === 'wait' || phase === 'hold');
        requestAnimationFrame(tick);
    }
    function play() {
        if (running || !onScreen || reduced) return;
        running = true;
        last = 0;
        requestAnimationFrame(tick);
    }

    // 第一次要格言大半進入畫面才開始打字（手機要捲到頭像下方才看得到），之後只要還看得到就繼續播放
    new IntersectionObserver(([entry]) => {
        if (!started && entry.intersectionRatio < 0.6) return;
        started = true;
        onScreen = entry.isIntersecting;
        play();
    }, { threshold: [0, 0.6] }).observe(motto);
    // 途中改成「減少動態效果」：直接顯示全文，也不留閃爍的游標；改回來則繼續播放
    motion.addEventListener('change', event => {
        reduced = event.matches;
        if (!reduced) {
            play();
            return;
        }
        render(chars.length, false);
        caret?.classList.remove('is-caret', 'is-caret-start');
        caret = null;
    });
}

function setupVisitorCount() {
    const footer = document.querySelector('.visitor-count[data-counter]');
    if (!footer) return;

    // 自架計數器（visitor-counter/）：即時更新，台灣時間半夜 12 點換日；同一個瀏覽器一天只算一次
    const today = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const storageKey = 'jianhuanglyu-portfolio-visit-day';
    let counted = false;
    try { counted = localStorage.getItem(storageKey) === today; }
    catch { /* Without storage every page load counts as a visit. */ }
    const hit = !counted && !navigator.webdriver;

    fetch(footer.dataset.counter + (hit ? '/hit' : '/stats'), { method: hit ? 'POST' : 'GET' })
        .then(response => response.ok ? response.json() : Promise.reject(new Error(response.status)))
        .then(({ today: daily, total }) => {
            if (hit) {
                try { localStorage.setItem(storageKey, today); }
                catch { /* The count still shows on this page. */ }
            }
            const format = value => Number(value).toLocaleString('zh-TW');
            footer.querySelector('[data-visitor-count="today"]').textContent = format(daily);
            footer.querySelector('[data-visitor-count="total"]').textContent = format(total);
            footer.hidden = false;
        })
        .catch(() => { /* 計數器連不上時，頁尾只顯示版權。 */ });
}

function setupBackground() {
    const backdrop = document.querySelector('.site-background');
    const scenes = new Map();
    for (const scene of document.querySelectorAll('.background-scene[data-background]')) {
        scenes.set(scene.dataset.background, scene);
    }
    const defaultScene = [...scenes.values()].find(scene => !scene.hidden) ?? scenes.values().next().value;
    if (!defaultScene) return;

    const picker = document.querySelector('#portfolio-background');
    const controls = document.querySelector('.background-controls');
    const preferenceKey = 'jianhuanglyu-portfolio-background';

    function selectBackground(value) {
        // 「無」：隱藏整個背景，頁面改回不透明的卡片樣式；已移除的舊選項（森林、海灘）改用預設場景
        const next = value === 'none' ? null : scenes.get(value) ?? defaultScene;
        for (const scene of scenes.values()) scene.hidden = scene !== next;
        if (backdrop) backdrop.hidden = !next;
        if (picker) picker.value = next ? next.dataset.background : 'none';
    }

    let saved = '';
    try { saved = localStorage.getItem(preferenceKey) || ''; }
    catch { /* The default background is available without storage. */ }
    selectBackground(saved);

    picker?.addEventListener('change', () => {
        selectBackground(picker.value);
        try { localStorage.setItem(preferenceKey, picker.value); }
        catch { /* The chosen background applies for the current page. */ }
    });

    if (controls) {
        placeViewControl(controls);
        controls.hidden = false;
    }
}

function setupViewTheme() {
    const picker = document.querySelector('#portfolio-view-theme');
    const preferenceKey = 'jianhuanglyu-portfolio-view-theme';
    // 只提供玄素與霧藍，預設玄素；舊偏好若是已移除的配色，改回預設
    const defaultTheme = 'monochrome';
    const choices = new Set(picker
        ? Array.from(picker.options, option => option.value)
        : [defaultTheme, 'mist']);
    const root = document.documentElement;
    const browserColor = document.querySelector('meta[name="theme-color"]');

    function applyTheme(value) {
        const theme = choices.has(value) ? value : defaultTheme;
        root.dataset.viewTheme = theme;
        if (picker) picker.value = theme;
        if (browserColor) browserColor.content = getComputedStyle(root).getPropertyValue('--canvas').trim();
    }

    let saved = '';
    try { saved = localStorage.getItem(preferenceKey) || ''; }
    catch { /* Theme selection still works when storage is unavailable. */ }
    applyTheme(saved);
    if (!picker) return;

    const control = picker.closest('.view-theme-control');
    if (control) placeViewControl(control);

    picker.addEventListener('change', () => {
        applyTheme(picker.value);
        try { localStorage.setItem(preferenceKey, picker.value); }
        catch { /* Keep the chosen theme for the current page. */ }
    });
}

function placeViewControl(control) {
    const panel = control.closest('.sb-sidenav-footer');
    if (!panel) return;
    if (document.body.classList.contains('sidebar-ready')) {
        panel.hidden = false;
    } else {
        document.querySelector('.site-footer .portfolio-shell')?.append(control);
    }
}

function sectionFor(link) {
    const href = link.getAttribute('href');
    return href.startsWith('#') ? document.getElementById(href.slice(1)) : null;
}

function setupNavigation() {
    const floatingMenu = window.matchMedia('(max-width: 1199.98px), (max-width: 1536px) and (any-pointer: coarse)');
    const navigation = sidebarLinks
        .map(link => ({ link, section: sectionFor(link) }))
        .filter(({ section }) => section && !section.hidden)
        .sort((a, b) => {
            if (a.section === b.section) return 0;
            return a.section.compareDocumentPosition(b.section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
        });

    let currentLink = null;
    let scrollFrame = 0;
    for (const link of sidebarLinks) {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
    }

    function drawerIsOpen() {
        return sidebarToggle.getAttribute('aria-expanded') === 'true';
    }

    function setDrawer(open) {
        const expanded = open && floatingMenu.matches;
        document.body.classList.toggle('sb-sidenav-toggled', expanded);
        sidebarToggle.setAttribute('aria-expanded', String(expanded));
        sidebar.inert = floatingMenu.matches && !expanded;
        pageContent.inert = expanded;
        scrim.hidden = !expanded;

        if (expanded) {
            (currentLink || sidebarLinks[0]).focus();
        }
    }

    function dismissDrawer() {
        setDrawer(false);
        sidebarToggle.focus();
    }

    sidebarToggle.addEventListener('click', () => setDrawer(!drawerIsOpen()));
    scrim.addEventListener('click', dismissDrawer);
    floatingMenu.addEventListener('change', () => {
        const focusWasInSidebar = sidebar.contains(document.activeElement);
        setDrawer(false);
        if (floatingMenu.matches && focusWasInSidebar) {
            sidebarToggle.focus();
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && drawerIsOpen()) {
            dismissDrawer();
        }
    });

    document.addEventListener('click', event => {
        const link = event.target.closest('a[href]');
        if (!link || !drawerIsOpen() || (!sidebar.contains(link) && !link.getAttribute('href').startsWith('#'))) return;
        setDrawer(false);
        const section = sectionFor(link);
        if (section) {
            if (!section.hasAttribute('tabindex')) section.tabIndex = -1;
            section.focus({ preventScroll: true });
        }
    });

    function syncNavigation() {
        scrollFrame = 0;
        const readingLine = Math.min(200, window.innerHeight * 0.35);
        let active = navigation[0]?.link;
        let activeTop = -Infinity;

        for (const { link, section } of navigation) {
            const top = section.getBoundingClientRect().top;
            if (top > readingLine) break;
            // 並排的區塊頂端同高：保留左側的區塊，除非網址的 # 指向右側區塊
            const besidePrevious = Math.abs(top - activeTop) < 1;
            if (!besidePrevious || link.hash === window.location.hash) active = link;
            activeTop = top;
        }

        if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
            const anchor = navigation.find(({ link }) => link.hash === window.location.hash);
            const anchorTop = anchor?.section.getBoundingClientRect().top ?? -1;
            active = anchorTop >= 0 && anchorTop < window.innerHeight ? anchor.link : navigation.at(-1)?.link;
        }

        if (active && active !== currentLink) {
            currentLink?.classList.remove('active');
            currentLink?.removeAttribute('aria-current');
            active.classList.add('active');
            active.setAttribute('aria-current', 'location');
            currentLink = active;
        }
    }

    function scheduleNavigationSync() {
        if (!scrollFrame) {
            scrollFrame = window.requestAnimationFrame(syncNavigation);
        }
    }

    document.body.classList.add('sidebar-ready');
    sidebarToggle.hidden = false;
    setDrawer(false);
    window.addEventListener('scroll', scheduleNavigationSync, { passive: true });
    window.addEventListener('resize', scheduleNavigationSync);
    window.addEventListener('hashchange', scheduleNavigationSync);
    syncNavigation();
}
