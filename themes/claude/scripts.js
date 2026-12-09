/* Share button: native share sheet when available, otherwise copy the link.
   Some built-in browsers (e.g. Quark) have no Web Share API and block the
   clipboard API, so every failure falls through to the next method and the
   user always gets a visible toast instead of silence. */
(function () {
  var btn = document.getElementById('share-button');
  var toast = document.getElementById('share-toast');
  if (!btn) return;

  var label = btn.querySelector('.share-label');
  var toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2600);
  }

  function showCopied() {
    if (label) {
      var old = label.textContent;
      label.textContent = '已复制';
      setTimeout(function () { label.textContent = old; }, 1600);
    }
    showToast('链接已复制，快去分享吧');
  }

  function copyLink() {
    var url = location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(showCopied, function () {
        fallbackCopy(url);
      });
      return;
    }
    fallbackCopy(url);
  }

  function fallbackCopy(url) {
    var ta = document.createElement('textarea');
    ta.value = url;
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) { ok = false; }
    document.body.removeChild(ta);
    if (ok) {
      showCopied();
    } else {
      showToast('复制失败，长按地址栏复制链接分享');
    }
  }

  btn.addEventListener('click', function () {
    var meta = document.querySelector('meta[name="description"]');
    var data = {
      title: document.title,
      text: meta ? meta.content : document.title,
      url: location.href
    };
    if (navigator.share) {
      navigator.share(data).then(function () { /* shared */ }, function () {
        copyLink();
      });
      return;
    }
    copyLink();
  });
})();
