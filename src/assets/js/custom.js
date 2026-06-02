(function () {
    'use strict';

    var DESKTOP_MEDIA = window.matchMedia('(min-width: 1024px)');
    var scheduledInit = 0;
    var originCounter = 0;

    function qs(sel, root) {
        return (root || document).querySelector(sel);
    }

    function qsa(sel, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(sel));
    }

    function isDesktopViewport() {
        return DESKTOP_MEDIA.matches;
    }

    function scheduleInit(delay) {
        if (scheduledInit) {
            clearTimeout(scheduledInit);
        }

        scheduledInit = window.setTimeout(function () {
            scheduledInit = 0;
            if (window.__realezaDomObserver) {
                window.__realezaDomObserver.disconnect();
            }
            init();
            if (window.__realezaDomObserver) {
                window.__realezaDomObserver.observe(document.body, { childList: true, subtree: true });
            }
        }, typeof delay === 'number' ? delay : 80);
    }

    function nodeMatchesSyncTarget(node) {
        if (!node || node.nodeType !== 1) return false;
        if (node.id === 'mainnav') return true;
        if (node.matches && (node.matches('custom-main-menu') || node.matches('.realeza-sub-header'))) return true;
        if (node.querySelector && (node.querySelector('custom-main-menu') || node.querySelector('#mainnav'))) return true;
        if (node.closest && (node.closest('#mainnav') || node.closest('.realeza-sub-header'))) return true;
        return false;
    }

    function shouldSyncForMutations(mutations) {
        return mutations.some(function (mutation) {
            if (nodeMatchesSyncTarget(mutation.target)) return true;

            return Array.prototype.some.call(mutation.addedNodes, nodeMatchesSyncTarget) ||
                Array.prototype.some.call(mutation.removedNodes, nodeMatchesSyncTarget);
        });
    }

    function ensureRuntimeBindings() {
        if (document.body && !window.__realezaDomObserver) {
            window.__realezaDomObserver = new MutationObserver(function (mutations) {
                if (shouldSyncForMutations(mutations)) {
                    scheduleInit(80);
                }
            });
            window.__realezaDomObserver.observe(document.body, { childList: true, subtree: true });
        }

        if (!window.__realezaViewportHandler) {
            window.__realezaViewportHandler = function () {
                scheduleInit(0);
            };

            if (DESKTOP_MEDIA.addEventListener) {
                DESKTOP_MEDIA.addEventListener('change', window.__realezaViewportHandler);
            } else if (DESKTOP_MEDIA.addListener) {
                DESKTOP_MEDIA.addListener(window.__realezaViewportHandler);
            }
        }
    }

    function initSimpleAds() {
        if (window.__realezaAdsInitialized) return;
        window.__realezaAdsInitialized = true;

        var checkAds = setInterval(function () {
            var ads = document.querySelectorAll('salla-advertisement .s-advertisement');
            
            if (ads.length > 0) {
/* ...existing logic... */
            clearInterval(checkAds); // Found the ads, stop polling
            
            if (ads.length > 1) {
                var currentIndex = 0;
                // Initialize
                ads.forEach(function (ad, index) {
                    ad.style.setProperty('display', index === 0 ? 'flex' : 'none', 'important');
                });
                // Rotate
                setInterval(function () {
                    ads[currentIndex].style.setProperty('display', 'none', 'important');
                    currentIndex = (currentIndex + 1) % ads.length;
                    ads[currentIndex].style.setProperty('display', 'flex', 'important');
                }, 5000);
            } else {
                ads[0].style.setProperty('display', 'flex', 'important');
            }
        }
    }, 500); // Check every half second
}

    function getHeaderRoots(mainnav) {
        if (!mainnav) return null;

        var shell = qs('.inner > .container > .flex', mainnav);
        if (!shell) return null;

        var children = Array.prototype.slice.call(shell.children);
        var leftHost = null;
        var rightHost = null;

        children.forEach(function (child) {
            if (!child || child.tagName !== 'DIV' || !child.classList.contains('flex') || !child.classList.contains('items-center')) {
                return;
            }

            if (child.classList.contains('justify-end')) {
                if (!rightHost) rightHost = child;
                return;
            }

            if (!leftHost) {
                leftHost = child;
            }
        });

        return leftHost && rightHost ? {
            shell: shell,
            leftHost: leftHost,
            rightHost: rightHost
        } : null;
    }

    function ensureOriginMarker(node) {
        if (!node || node.getAttribute('data-realeza-origin-id')) return;
        if (!node.parentNode) return;

        originCounter += 1;

        var originId = 'realeza-origin-' + originCounter;
        var marker = document.createElement('span');

        marker.hidden = true;
        marker.setAttribute('data-realeza-origin-marker', '1');
        marker.setAttribute('data-realeza-origin-id', originId);

        node.parentNode.insertBefore(marker, node);
        node.setAttribute('data-realeza-origin-id', originId);
    }

    function restoreNodeFromMarker(node) {
        if (!node) return false;

        var originId = node.getAttribute('data-realeza-origin-id');
        if (!originId) return false;

        var marker = qs('[data-realeza-origin-marker="1"][data-realeza-origin-id="' + originId + '"]');
        if (!marker || !marker.parentNode) return false;

        if (marker.nextSibling !== node) {
            marker.parentNode.insertBefore(node, marker.nextSibling);
        }

        return true;
    }

    function restoreManagedHeaderNodes() {
        qsa('[data-realeza-origin-id]:not([data-realeza-origin-marker])').forEach(function (node) {
            restoreNodeFromMarker(node);
        });

        // Ensure language and search are reset if they were moved
        var lang = qs('.realeza-lang-switcher');
        if (lang) {
            restoreNodeFromMarker(lang);
        }
        var search = qs('.realeza-search-btn');
        if (search) {
            restoreNodeFromMarker(search);
        }
    }

    function ensureMenuAnchor(mainnav) {
        if (!mainnav) return null;

        var storedAnchor = mainnav.__realezaMenuAnchor;
        if (storedAnchor && storedAnchor.parentNode) {
            return storedAnchor;
        }

        var existingAnchor = qs('[data-realeza-menu-anchor]');
        if (existingAnchor && existingAnchor.parentNode) {
            mainnav.__realezaMenuAnchor = existingAnchor;
            return existingAnchor;
        }

        var menuHost = qs('custom-main-menu', mainnav);
        if (!menuHost || !menuHost.parentNode) {
            return null;
        }

        var anchor = document.createElement('span');
        anchor.hidden = true;
        anchor.setAttribute('data-realeza-menu-anchor', '1');

        menuHost.parentNode.insertBefore(anchor, menuHost);
        mainnav.__realezaMenuAnchor = anchor;
        return anchor;
    }

    function ensureMenuShadowObserver(menuHost) {
        if (!menuHost || !menuHost.shadowRoot || menuHost.__realezaShadowObserver) return;

        menuHost.__realezaShadowObserver = new MutationObserver(function () {
            scheduleInit(80);
        });
        menuHost.__realezaShadowObserver.observe(menuHost.shadowRoot, { childList: true, subtree: true });
    }

    function isLikelyDesktopItem(item) {
        if (!item || item.tagName !== 'LI') return false;

        var rawClasses = item.getAttribute('class') || '';
        return rawClasses.indexOf('root-level') !== -1 ||
            rawClasses.indexOf('lg:!block') !== -1 ||
            rawClasses.indexOf('lg:!inline-block') !== -1;
    }

    function hasDesktopItems(menu) {
        if (!menu) return false;

        return Array.prototype.some.call(menu.children, isLikelyDesktopItem);
    }

    function findDesktopMenuList(menuHost) {
        if (!menuHost) return null;

        var roots = [];
        if (menuHost.shadowRoot) {
            roots.push(menuHost.shadowRoot);
        }
        roots.push(menuHost);

        for (var i = 0; i < roots.length; i++) {
            var root = roots[i];
            var menus = qsa('ul.main-menu', root);

            for (var j = 0; j < menus.length; j++) {
                if (hasDesktopItems(menus[j])) {
                    return {
                        menu: menus[j],
                        root: root,
                        isShadow: root !== menuHost
                    };
                }
            }
        }

        return null;
    }

    function findMenuSubmenu(item) {
        if (!item) return null;

        var namedSubmenu = qs('.sub-menu, .dropdown-menu', item);
        if (namedSubmenu) {
            return namedSubmenu;
        }

        var nestedLists = qsa('ul', item);
        for (var i = 0; i < nestedLists.length; i++) {
            if (!nestedLists[i].classList.contains('main-menu')) {
                return nestedLists[i];
            }
        }

        return null;
    }

    function findDirectLink(item) {
        if (!item) return null;

        for (var i = 0; i < item.children.length; i++) {
            var child = item.children[i];
            if (child && child.tagName === 'A') {
                return child;
            }
        }

        return qs('a[href]', item);
    }

    // Read the live Salla menu and map it into a lightweight desktop nav model.
    function extractDesktopMenuItems(menuHost) {
        var found = findDesktopMenuList(menuHost);
        if (!found || !found.menu) return [];

        var seen = {};

        return Array.prototype.reduce.call(found.menu.children, function (items, item) {
            if (!item || item.tagName !== 'LI') return items;

            var rawClasses = item.getAttribute('class') || '';
            if (rawClasses.indexOf('lg:hidden') !== -1 || !isLikelyDesktopItem(item)) {
                return items;
            }

            var link = findDirectLink(item);
            if (!link) return items;

            var label = (link.textContent || '').replace(/\s+/g, ' ').trim();
            var href = link.getAttribute('href') || link.href || '';
            if (!label || !href) return items;

            var key = label + '|' + href;
            if (seen[key]) return items;
            seen[key] = true;

            var submenu = findMenuSubmenu(item);
            var children = [];

            if (submenu) {
                var childSeen = {};
                qsa('a[href]', submenu).forEach(function (childLink) {
                    var childLabel = (childLink.textContent || '').replace(/\s+/g, ' ').trim();
                    var childHref = childLink.getAttribute('href') || childLink.href || '';
                    if (!childLabel || !childHref) return;
                    if (childHref === href && childLabel === label) return;

                    var childKey = childLabel + '|' + childHref;
                    if (childSeen[childKey]) return;
                    childSeen[childKey] = true;

                    children.push({
                        label: childLabel,
                        href: childHref
                    });
                });
            }

            if (!children.length) {
                children = getFallbackChildren(label, href);
            }

            items.push({
                label: label,
                href: href,
                children: children
            });

            return items;
        }, []);
    }

    function buildMenuSignature(items) {
        return items.map(function (item) {
            var childSig = (item.children || []).map(function (child) {
                return child.label + '|' + child.href;
            }).join('^');

            return item.label + '|' + item.href + '>' + childSig;
        }).join('||');
    }

    function buildMenuUrl(baseHref, path) {
        try {
            return new URL(path, new URL(baseHref || window.location.href, window.location.href).origin).href;
        } catch (e) {
            return new URL(path, window.location.origin).href;
        }
    }

    function getFallbackChildren(label, href) {
        var normalized = (label || '').toLowerCase();
        var isMen = normalized === 'men' || normalized === '\u0631\u062c\u0627\u0644';
        var isWomen = normalized === 'women' || normalized === '\u0646\u0633\u0627\u0621';

        if (!isMen && !isWomen) {
            isMen = href.indexOf('751062319') !== -1 || href.indexOf('c751062319') !== -1;
            isWomen = href.indexOf('1176430644') !== -1 || href.indexOf('1241760978') !== -1 || href.indexOf('c1241760978') !== -1;
        }

        if (isMen) {
            return [
                {
                    label: '\u0633\u0627\u0639\u0627\u062a \u0631\u062c\u0627\u0644\u064a\u0629',
                    href: buildMenuUrl(href, '/\u0633\u0627\u0639\u0627\u062a-\u0631\u062c\u0627\u0644\u064a\u0629/c676451522')
                },
                {
                    label: '\u0643\u0648\u0644\u064a\u0643\u0634\u0646 \u0631\u062c\u0627\u0644\u064a',
                    href: buildMenuUrl(href, '/\u0643\u0648\u0644\u064a\u0643\u0634\u0646-\u0631\u062c\u0627\u0644\u064a/c634426657')
                }
            ];
        }

        if (isWomen) {
            return [
                {
                    label: '\u0633\u0627\u0639\u0627\u062a \u0646\u0633\u0627\u0626\u064a\u0629',
                    href: buildMenuUrl(href, '/\u0633\u0627\u0639\u0627\u062a-\u0646\u0633\u0627\u0626\u064a\u0629/c1584707009')
                },
                {
                    label: '\u0625\u0643\u0633\u0633\u0648\u0627\u0631\u0627\u062a \u0646\u0633\u0627\u0626\u064a\u0629',
                    href: buildMenuUrl(href, '/\u0625\u0643\u0633\u0633\u0648\u0627\u0631\u0627\u062a-\u0646\u0633\u0627\u0626\u064a\u0629/c1241760978')
                }
            ];
        }

        return [];
    }

    // Render the compact desktop sub-nav used under the main header.
    function renderRsMenu(inner, items) {
        var signature = buildMenuSignature(items);
        if (inner.getAttribute('data-realeza-menu-signature') === signature) {
            return;
        }

        inner.textContent = '';
        inner.setAttribute('data-realeza-render-mode', 'rs');
        inner.setAttribute('data-realeza-menu-signature', signature);

        items.forEach(function (item) {
            var wrapper = document.createElement('div');
            wrapper.className = 'rs-item';

            var link = document.createElement('a');
            link.className = 'rs-link';
            link.href = item.href;
            link.textContent = item.label;
            wrapper.appendChild(link);

            if (item.children && item.children.length) {
                var arrow = document.createElement('span');
                arrow.className = 'rs-arrow';
                arrow.textContent = '\u25BE';
                link.appendChild(arrow);

                var dropdown = document.createElement('div');
                dropdown.className = 'rs-dd';
                dropdown.setAttribute('role', 'menu');

                item.children.forEach(function (child) {
                    var childLink = document.createElement('a');
                    childLink.href = child.href;
                    childLink.setAttribute('role', 'menuitem');
                    childLink.textContent = child.label;
                    dropdown.appendChild(childLink);
                });

                wrapper.appendChild(dropdown);
            }

            inner.appendChild(wrapper);
        });
    }

    function ensureSubHeaderElements(mainnav) {
        if (!mainnav) return null;

        var nextSibling = mainnav.nextElementSibling;
        var allSubs = qsa('.realeza-sub-header');
        var sub = nextSibling && nextSibling.classList.contains('realeza-sub-header') ? nextSibling : allSubs[0];
        var inner;

        if (!sub) {
            sub = document.createElement('div');
            sub.className = 'realeza-sub-header';

            inner = document.createElement('div');
            inner.className = 'realeza-sub-inner container';

            sub.appendChild(inner);
            mainnav.insertAdjacentElement('afterend', sub);
        } else {
            if (sub !== nextSibling) {
                mainnav.insertAdjacentElement('afterend', sub);
            }

            allSubs.forEach(function (node) {
                if (node !== sub) {
                    node.remove();
                }
            });

            inner = qs('.realeza-sub-inner', sub);
            if (!inner) {
                inner = document.createElement('div');
                inner.className = 'realeza-sub-inner container';
                sub.appendChild(inner);
            }
        }

        return {
            sub: sub,
            inner: inner
        };
    }

    function ensureMobileTools(mainnav) {
        if (!mainnav) return null;

        var allBars = qsa('.realeza-mobile-tools');
        var bar = allBars[0];

        if (!bar) {
            bar = document.createElement('div');
            bar.className = 'realeza-mobile-tools is-empty';
            mainnav.insertAdjacentElement('beforebegin', bar);
        } else if (bar.nextElementSibling !== mainnav) {
            mainnav.insertAdjacentElement('beforebegin', bar);
        }

        allBars.forEach(function (node) {
            if (node !== bar) {
                node.remove();
            }
        });

        return bar;
    }

    function cleanupMobileBrandSlot(mainnav) {
        if (!mainnav) return;

        qsa('.realeza-mobile-brand-slot', mainnav).forEach(function (slot) {
            if (!slot.children.length) {
                slot.remove();
            }
        });
    }

    function restoreMenuToAnchor(menuHost, anchor) {
        if (!menuHost || !anchor || !anchor.parentNode) return false;

        if (anchor.nextSibling !== menuHost) {
            anchor.parentNode.insertBefore(menuHost, anchor.nextSibling);
        }

        return true;
    }

    // Build the desktop-only sub-header from the live Salla menu, but keep the
    // original component in place so mobile navigation stays native.
    function syncSubHeader() {
        var mainnav = qs('#mainnav');
        if (!mainnav) return;

        var structure = ensureSubHeaderElements(mainnav);
        if (!structure) return;

        var sub = structure.sub;
        var inner = structure.inner;
        var menuAnchor = ensureMenuAnchor(mainnav);
        var menuInSub = qs('custom-main-menu', inner);
        var menuInHeader = qs('custom-main-menu', mainnav);

        if (menuInHeader && menuInSub && menuInHeader !== menuInSub) {
            menuInSub.remove();
            menuInSub = null;
        }

        var liveMenu = menuInHeader || menuInSub || qs('custom-main-menu');

        if (liveMenu) {
            ensureMenuShadowObserver(liveMenu);
        }

        if (!isDesktopViewport()) {
            sub.classList.add('is-empty');
            inner.removeAttribute('data-realeza-render-mode');
            inner.removeAttribute('data-realeza-menu-signature');
            inner.textContent = '';

            if (liveMenu) {
                liveMenu.style.removeProperty('display');
            }

            if (liveMenu && liveMenu.parentNode === inner && menuAnchor) {
                restoreMenuToAnchor(liveMenu, menuAnchor);
            }
            return;
        }

        if (!liveMenu) {
            sub.classList.add('is-empty');
            return;
        }

        if (liveMenu.parentNode === inner && menuAnchor) {
            restoreMenuToAnchor(liveMenu, menuAnchor);
        }

        var items = extractDesktopMenuItems(liveMenu);
        if (!items.length) {
            sub.classList.add('is-empty');
            inner.removeAttribute('data-realeza-render-mode');
            inner.removeAttribute('data-realeza-menu-signature');
            inner.textContent = '';
            liveMenu.style.removeProperty('display');
            return;
        }

        liveMenu.setAttribute('data-realeza-source-menu', '1');
        liveMenu.style.setProperty('display', 'none', 'important');
        renderRsMenu(inner, items);
        sub.classList.remove('is-empty');
    }

    function ensureIconGroups(mainnav) {
        var roots = getHeaderRoots(mainnav);
        if (!roots) return null;

        var left = qs('.realeza-icons-left', roots.leftHost);
        if (!left) {
            left = document.createElement('div');
            left.className = 'realeza-icons-left flex items-center';
            roots.leftHost.insertBefore(left, roots.leftHost.firstChild);
        }

        var right = roots.rightHost;
        if (!right.classList.contains('realeza-icons-right')) {
            right.classList.add('realeza-icons-right');
        }

        if (left.style.display === 'none') left.style.setProperty('display', 'flex', 'important');
        if (right.style.display === 'none') right.style.setProperty('display', 'flex', 'important');

        return {
            left: left,
            right: right
        };
    }

    function moveNodes(mainnav, selectors, target) {
        if (!mainnav || !target) return;

        selectors.forEach(function (sel) {
            qsa(sel, mainnav).forEach(function (node) {
                if (node === target || node.contains(target)) return;

                ensureOriginMarker(node);

                if (node.parentNode !== target) {
                    target.appendChild(node);
                }
            });
        });
    }

    function moveNativeHeaderIcons(mainnav, target) {
        moveNodes(mainnav, [
            'button.header-btn[aria-label="user-icon"]',
            'salla-cart-summary',
            'salla-mini-checkout-widget',
            '.s-header-cart',
            '.s-mini-cart',
            '.s-header-account',
            '.s-header-login',
            '.s-header-user'
        ], target);
    }

    function ensureLangSwitcher(mainnav, target) {
        if (!mainnav || !target) return null;

        var sw = qs('.realeza-lang-switcher');
        if (!sw) {
            sw = document.createElement('button');
            sw.className = 'realeza-lang-switcher header-btn';
            sw.setAttribute('type', 'button');
            sw.innerHTML = '<span>\u0627\u0644\u0639\u0631\u0628\u064a\u0629</span><span class="mx-1.5">|</span><span>EN</span>';
            sw.addEventListener('click', function () {
                if (window.salla && salla.event) {
                    salla.event.dispatch('localization::open');
                }
            });
        }

        if (sw.parentNode !== target) {
            target.appendChild(sw);
        }

        return sw;
    }

    function ensureSearchBtn(mainnav, target, preferNativeSearch) {
        if (!mainnav || !target) return null;

        var customBtn = qs('.realeza-search-btn');

        if (preferNativeSearch) {
            var nativeSearch = qs('.s-header-search-btn, [data-element="search"], .s-header-search', mainnav);
            if (nativeSearch) {
                if (customBtn) {
                    customBtn.remove();
                }

                ensureOriginMarker(nativeSearch);

                if (nativeSearch.parentNode !== target) {
                    target.appendChild(nativeSearch);
                }

                return nativeSearch;
            }
        }

        var btn = customBtn;
        if (!btn) {
            btn = document.createElement('button');
            btn.className = 'realeza-search-btn header-btn';
            btn.setAttribute('type', 'button');
            btn.setAttribute('aria-label', '\u0628\u062d\u062b');
            btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>';
            btn.addEventListener('click', function () {
                if (window.salla && salla.event) {
                    salla.event.dispatch('search::open');
                } else {
                    var fallback = qs('.s-header-search-btn');
                    if (fallback) fallback.click();
                }
            });
        }

        if (btn.parentNode !== target) {
            target.appendChild(btn);
        }

        return btn;
    }

    // Apply the custom desktop header layout.
    function syncDesktopHeader(mainnav) {
        restoreManagedHeaderNodes();
        cleanupMobileBrandSlot(mainnav);

        var groups = ensureIconGroups(mainnav);
        if (!groups) return;

        var mobileTools = qs('.realeza-mobile-tools');
        if (mobileTools) {
            mobileTools.classList.add('is-empty');
        }

        moveNativeHeaderIcons(mainnav, groups.right);

        var lang = ensureLangSwitcher(mainnav, groups.left);
        if (lang) {
            lang.style.removeProperty('display');
        }

        var search = ensureSearchBtn(mainnav, groups.left, true);
        if (search && search.classList.contains('realeza-search-btn')) {
            search.style.removeProperty('display');
        }
    }

    /* Mobile-only helpers and behavior */
    function hasOnlySyntheticChildren(node) {
        if (!node) return true;

        return !Array.prototype.some.call(node.children, function (child) {
            if (!child || child.nodeType !== 1) return false;

            return !child.classList.contains('realeza-lang-switcher') &&
                !child.classList.contains('realeza-search-btn');
        });
    }

    function getDirectMenuTrigger(item) {
        if (!item) return null;

        for (var i = 0; i < item.children.length; i++) {
            var child = item.children[i];
            if (!child) continue;

            if (child.tagName === 'A' || child.tagName === 'BUTTON') {
                return child;
            }
        }

        return null;
    }

    function getDirectMenuPanel(item) {
        if (!item) return null;

        for (var i = 0; i < item.children.length; i++) {
            var child = item.children[i];
            if (!child) continue;

            if (child.tagName === 'UL' || child.classList.contains('sub-menu') || child.classList.contains('dropdown-menu')) {
                return child;
            }
        }

        return null;
    }

    function syncAccordionPanelHeights(menu) {
        if (!menu) return;

        qsa('.realeza-mobile-accordion-item.is-open > .realeza-mobile-accordion-panel', menu).forEach(function (panel) {
            panel.style.maxHeight = panel.scrollHeight + 'px';
        });
    }

    function toggleAccordionItem(item, menu) {
        if (!item) return;

        var panel = getDirectMenuPanel(item);
        if (!panel) return;

        var willOpen = !item.classList.contains('is-open');

        Array.prototype.forEach.call(item.parentNode ? item.parentNode.children : [], function (sibling) {
            if (!sibling || sibling === item || !sibling.classList || !sibling.classList.contains('realeza-mobile-accordion-item')) {
                return;
            }

            sibling.classList.remove('is-open');

            var siblingPanel = getDirectMenuPanel(sibling);
            if (siblingPanel) {
                siblingPanel.style.maxHeight = '0px';
            }
        });

        item.classList.toggle('is-open', willOpen);
        panel.style.maxHeight = willOpen ? panel.scrollHeight + 'px' : '0px';

        window.setTimeout(function () {
            syncAccordionPanelHeights(menu);
        }, 30);
    }

    function initMobileMenuAccordion(mainnav) {
        if (!mainnav || isDesktopViewport()) return;

        var menu = qs('#mobile-menu, .mobile-menu', mainnav);
        if (!menu) return;

        qsa('li', menu).forEach(function (item) {
            var panel = getDirectMenuPanel(item);
            var trigger = getDirectMenuTrigger(item);

            if (!panel || !trigger) return;

            item.classList.add('realeza-mobile-accordion-item');
            trigger.classList.add('realeza-mobile-accordion-trigger');
            panel.classList.add('realeza-mobile-accordion-panel');

            if (!item.classList.contains('is-open')) {
                panel.style.maxHeight = '0px';
            }

            if (!trigger.__realezaAccordionBound) {
                trigger.addEventListener('click', function (event) {
                    if (isDesktopViewport()) return;

                    event.preventDefault();
                    event.stopPropagation();
                    toggleAccordionItem(item, menu);
                });

                trigger.__realezaAccordionBound = true;
            }
        });

        syncAccordionPanelHeights(menu);
    }

    // Keep mobile to a single compressed header bar.
    function syncMobileHeader(mainnav) {
        var roots = getHeaderRoots(mainnav);
        if (!roots) return;

        restoreManagedHeaderNodes();
        cleanupMobileBrandSlot(mainnav);

        var tools = qs('.realeza-mobile-tools');
        if (tools) {
            tools.classList.remove('is-empty');
            
            // Move Search, Lang, Profile to Tools bar
            var search = ensureSearchBtn(mainnav, tools, false); // Force custom search button
            var lang = ensureLangSwitcher(mainnav, tools);
            
            // Move Account/User icon
            moveNodes(mainnav, [
                'button.header-btn[aria-label="user-icon"]',
                '.s-header-account',
                '.s-header-login',
                '.s-header-user'
            ], tools);

            // Style fixes for tools bar icons
            if (search) {
                search.classList.add('header-btn');
                search.style.setProperty('display', 'flex', 'important');
                search.style.setProperty('visibility', 'visible', 'important');
            }
            if (lang) {
                lang.classList.add('header-btn');
                lang.style.setProperty('display', 'flex', 'important');
                lang.style.setProperty('visibility', 'visible', 'important');
            }
        }

        var brand = qs('.navbar-brand', roots.leftHost) || qs('.navbar-brand', mainnav);
        var brandSlot = qs('.realeza-mobile-brand-slot', roots.shell);
        if (!brandSlot) {
            brandSlot = document.createElement('div');
            brandSlot.className = 'realeza-mobile-brand-slot';
            roots.shell.insertBefore(brandSlot, roots.rightHost);
        }

        if (brand) {
            ensureOriginMarker(brand);
            if (brand.parentNode !== brandSlot) {
                brandSlot.appendChild(brand);
            }
        }

        moveNodes(mainnav, [
            'salla-cart-summary',
            'salla-mini-checkout-widget',
            '.s-header-cart',
            '.s-mini-cart'
        ], roots.rightHost);

        var leftWrapper = qs('.realeza-icons-left', roots.leftHost);
        if (leftWrapper) {
            if (hasOnlySyntheticChildren(leftWrapper)) {
                leftWrapper.remove();
            }
        }

        roots.rightHost.classList.remove('realeza-icons-right');
        initMobileMenuAccordion(mainnav);
    }

    function initScrollHide() {
        if (window.__realezaScrollHideBound) return;
        window.__realezaScrollHideBound = true;

        var lastScrollTop = 0;
        window.addEventListener('scroll', function () {
            var subHeader = qs('.realeza-sub-header');
            var mobileTools = qs('.realeza-mobile-tools');
            var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            var goingDown = scrollTop > lastScrollTop && scrollTop > 100;

            if (isDesktopViewport()) {
                if (subHeader) {
                    subHeader.style.transform = goingDown ? 'translateY(-100%)' : 'translateY(0)';
                    subHeader.style.opacity = goingDown ? '0' : '1';
                    subHeader.style.pointerEvents = goingDown ? 'none' : 'auto';
                }

                if (mobileTools) {
                    mobileTools.style.transform = 'translateY(0)';
                    mobileTools.style.opacity = '1';
                    mobileTools.style.pointerEvents = 'auto';
                }
            } else if (mobileTools && !mobileTools.classList.contains('is-empty')) {
                mobileTools.style.transform = goingDown ? 'translateY(-100%)' : 'translateY(0)';
                mobileTools.style.opacity = goingDown ? '0' : '1';
                mobileTools.style.pointerEvents = goingDown ? 'none' : 'auto';
            }

            lastScrollTop = Math.max(0, scrollTop);
        }, { passive: true });
    }

    function ensureEnglishBrand() {
        var h1 = qs('.navbar-brand h1.sr-only');
        if (h1 && h1.innerText.trim() !== 'Realeeza') {
            h1.innerText = 'Realeeza';
        }
    }

    /**
     * Corrects the wishlist button position on product cards to avoid colliding with
     * discount badges on the right (logical start in RTL).
     */
    function fixWishlistPosition() {
        var wishlistButtons = qsa('salla-button.s-product-card-wishlist-btn, .s-product-card-wishlist-btn');
        wishlistButtons.forEach(function (btn) {
            btn.style.setProperty('left', '12px', 'important');
            btn.style.setProperty('right', 'auto', 'important');
            btn.style.setProperty('inset-inline-start', 'auto', 'important');
        });

        // Also target the legacy class if it's lurking
        var legacyWishlist = qsa('.btn--wishlist');
        legacyWishlist.forEach(function (btn) {
            btn.style.setProperty('left', '12px', 'important');
            btn.style.setProperty('right', 'auto', 'important');
            btn.style.setProperty('inset-inline-start', 'auto', 'important');
        });
    }

    var HOMEPAGE_PRODUCT_SECTIONS = {
        selections: {
            title: '\u0645\u062e\u062a\u0627\u0631\u0627\u062a \u0631\u064a\u0627\u0644\u064a\u0632\u0627',
            subtitle: '\u0647\u062f\u0627\u064a\u0627 \u0631\u062c\u0627\u0644\u064a\u0629 \u0648\u0642\u0637\u0639 \u0645\u062e\u062a\u0627\u0631\u0629 \u0644\u062a\u0631\u0641\u0639 \u062b\u0642\u0629 \u0627\u0644\u0627\u062e\u062a\u064a\u0627\u0631',
            ids: [1584909125, 1364020799, 1729310902, 448348501, 1904947610, 541041398]
        },
        offers: {
            title: '\u0639\u0631\u0648\u0636 \u0631\u064a\u0627\u0644\u064a\u0632\u0627',
            subtitle: '\u0633\u0627\u0639\u0627\u062a \u0648\u0625\u0643\u0633\u0633\u0648\u0627\u0631\u0627\u062a \u0646\u0633\u0627\u0626\u064a\u0629 \u0628\u0633\u0639\u0631 \u0645\u0645\u064a\u0632',
            ids: [1537464, 834406717, 406646161, 1305083957, 786184587, 1464300898]
        }
    };

    function getBlockTitle(section, slider) {
        var attrTitle = slider && slider.getAttribute('block-title');
        var heading = section && qs('h2, h3', section);
        return ((attrTitle || '') + ' ' + (heading ? heading.textContent : '')).replace(/\s+/g, ' ').trim();
    }

    function setProductSliderProducts(slider, config) {
        if (!slider || !config) return;

        slider.setAttribute('source', 'selected');
        slider.setAttribute('source-value', '[' + config.ids.join(',') + ']');
        slider.setAttribute('limit', String(config.ids.length));
        slider.setAttribute('block-title', config.title);

        if (config.subtitle) {
            slider.setAttribute('block-subTitle', config.subtitle);
        }

        if (typeof slider.reload === 'function') {
            try {
                slider.reload();
            } catch (e) {
                // The Salla component may not be hydrated yet; attributes are enough.
            }
        }
    }

    function updateSliderWithBgCopy(section, config) {
        if (!section || !config) return;

        var heading = qs('.slider-bg h3', section);
        var paragraph = qs('.slider-bg p', section);

        if (heading) {
            heading.textContent = config.title;
        }

        if (paragraph) {
            paragraph.textContent = config.subtitle || '';
        }
    }

    function syncHomepageProductSections() {
        var productSliders = qsa('salla-products-slider');
        if (!productSliders.length) return;

        productSliders.forEach(function (slider) {
            var section = slider.closest('section.s-block');
            if (!section) return;

            var title = getBlockTitle(section, slider);
            var sliderId = slider.getAttribute('slider-id') || '';

            if (section.id === 'best-offers-3-slider' || title.indexOf('\u0623\u062d\u062f\u062b \u0627\u0644\u0645\u0646\u062a\u062c\u0627\u062a') !== -1) {
                setProductSliderProducts(slider, HOMEPAGE_PRODUCT_SECTIONS.selections);
                return;
            }

            if (title.indexOf('\u0627\u0644\u0623\u0643\u062b\u0631 \u0645\u0628\u064a\u0639') !== -1 || title.indexOf('\u0627\u0644\u0627\u0643\u062b\u0631 \u0645\u0628\u064a\u0639') !== -1 || sliderId === 'slider-with-bg-4') {
                section.style.setProperty('display', 'none', 'important');
                return;
            }

            if (title.indexOf('\u0639\u0631\u0648\u0636') !== -1 || sliderId === 'slider-with-bg-5') {
                updateSliderWithBgCopy(section, HOMEPAGE_PRODUCT_SECTIONS.offers);
                setProductSliderProducts(slider, HOMEPAGE_PRODUCT_SECTIONS.offers);
            }
        });
    }

    function init() {
        ensureRuntimeBindings();
        initSimpleAds();

        var mainnav = qs('#mainnav');

        syncSubHeader();

        if (mainnav) {
            if (isDesktopViewport()) {
                syncDesktopHeader(mainnav);
            } else {
                syncMobileHeader(mainnav);
            }
        }

        initScrollHide();
        ensureEnglishBrand();
        fixWishlistPosition();
        syncHomepageProductSections();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    window.addEventListener('salla:loaded', init);
    window.addEventListener('turbolinks:load', init);
    window.addEventListener('popstate', function () {
        setTimeout(init, 400);
    });
})();
