/* Privacy-focused website analytics. No consent UI, cookies, or identity tracking. */
(function () {
  'use strict';
  if (window.__websiteAnalytics) return;
  window.__websiteAnalytics = true;
  var config = document.currentScript;
  var id = config && config.getAttribute('data-umami-id');
  if (!id) return;
  var books = {
    book3: 'Agentic AI for Busy Product Managers',
    book4: 'Why Agentic AI Products Fail',
    book5: 'The Agentic AI Team',
    book6: 'The Agentic AI Practitioner',
    book7: 'Agentic AI for Product Leaders, the OneBook',
    evals: 'The Book of Evals'
  };
  // These event names match the existing Umami goals. Evals is a standalone title.
  var readEvents = {
    book3: 'read-book-1', book4: 'read-book-2', book5: 'read-book-3',
    book6: 'read-book-4', book7: 'read-book-5', evals: 'read-book-evals'
  };
  var isBooks = id === '6701185a-719e-4b6f-baaf-dcd504ef6b1a';
  var bookKey = isBooks ? location.pathname.split('/')[1] : '';
  var book = Object.prototype.hasOwnProperty.call(books, bookKey) ? books[bookKey] : '';
  var utmKeys = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'];
  function cleanUrl(value, campaign) {
    if (!value) return '';
    try {
      var u = new URL(value, location.href);
      var q = new URLSearchParams();
      if (campaign) utmKeys.forEach(function (key) {
        var v = u.searchParams.get(key);
        if (v && !/@|%40/i.test(v)) q.set(key, v.slice(0, 100));
      });
      u.search = q.toString(); u.hash = '';
      return /^[a-z]+:\/\//i.test(value) ? u.origin + u.pathname + u.search : u.pathname + u.search;
    } catch (e) { return ''; }
  }
  window.websiteAnalyticsBeforeSend = function (type, payload) {
    if (payload.url) payload.url = cleanUrl(payload.url, true);
    if (payload.referrer) payload.referrer = cleanUrl(payload.referrer, false);
    if (isBooks) payload.tag = book || 'Book site: other pages';
    return payload;
  };
  var script = document.createElement('script');
  script.defer = true;
  script.src = 'https://cloud.umami.is/script.js';
  script.setAttribute('data-website-id', id);
  script.setAttribute('data-before-send', 'websiteAnalyticsBeforeSend');
  script.setAttribute('data-exclude-hash', 'true');
  script.setAttribute('data-do-not-track', 'true');
  if (isBooks) script.setAttribute('data-tag', book || 'Book site: other pages');
  script.onload = function () {
    if (book && window.umami) window.umami.track(readEvents[bookKey], {book: book});
  };
  document.head.appendChild(script);

  var series = 'Series (not a specific book)';
  var amazonBooks = {
    '/d/0dCz9Lbx': books.book3,
    '/d/0cdvAyjn': books.book4,
    '/d/0jhGrB91': books.book5,
    '/d/03VHltDf': books.book7,
    '/d/0iJbsvWf': books.evals,
    '/dp/B0HBNHDGFR': books.book3,
    '/dp/B0HH7YGQ54': books.book6,
    '/dp/B0HLPF92PQ': books.book7,
    '/dp/B0H6311T43': series
  };
  function amazonTitle(u, element) {
    // Amazon may add a title slug before /dp/ or a referral path after the ASIN.
    var product = u.pathname.match(/\/dp\/([A-Z0-9]{10})(?=\/|$)/i);
    var path = product ? '/dp/' + product[1].toUpperCase() : u.pathname.replace(/\/+$/, '');
    if (amazonBooks[path]) return amazonBooks[path];
    return element && /series on amazon/i.test(element.textContent || '') ? series : '';
  }
  var clickBook = '';
  function report(href, element) {
    var u;
    try { u = new URL(href, location.href); } catch (e) { return; }
    if (!/^https?:$/.test(u.protocol) || u.hostname === location.hostname) return;
    var amazon = /(^|\.)(amazon\.[a-z.]+|amzn\.to|a\.co)$/.test(u.hostname);
    var name = amazon ? 'amazon-click' : /(^|\.)linkedin\.com$/.test(u.hostname) ? 'linkedin-click' : u.hostname === 'data-decisions-and-clinics.com' ? 'blog-click' : 'outbound';
    var title = amazon ? amazonTitle(u, element) : '';
    if (!title) title = clickBook || book || 'Unassigned';
    var data = {href: cleanUrl(u.href, false), from: location.pathname, book: title};
    var params = new URLSearchParams(location.search);
    ['utm_campaign','utm_content'].forEach(function (key) {
      var value = params.get(key);
      if (value && !/@|%40/i.test(value)) data[key === 'utm_campaign' ? 'campaign' : 'variant'] = value.slice(0,100);
    });
    try { if (window.umami) window.umami.track(name, data); } catch (e) {}
  }
  document.addEventListener('click', function (event) {
    var target = event.target;
    var card = target && target.closest ? target.closest('.book-card, .book-wide') : null;
    clickBook = '';
    if (isBooks && card) {
      // Catalogue cards can be articles containing links, or links themselves.
      try {
        var link = card.getAttribute('href') ? card : card.querySelector('a[href]');
        var url = link && new URL(link.getAttribute('href'), location.href);
        if (url && url.origin === location.origin) {
          var key = url.pathname.split('/')[1];
          if (Object.prototype.hasOwnProperty.call(books, key)) clickBook = books[key];
        }
      } catch (e) {}
    }
    var a = target && target.closest ? target.closest('a[href]') : null;
    if (a) report(a.getAttribute('href'), a);
    setTimeout(function () { clickBook = ''; }, 0);
  }, true);
  var nativeOpen = window.open;
  window.open = function (url) {
    report(String(url), null);
    return nativeOpen.apply(window, arguments);
  };
})();
