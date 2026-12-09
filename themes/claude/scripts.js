/* Share button: native share sheet when available, otherwise copy the link.
   Some built-in browsers (e.g. Quark) have no Web Share API and block the
   clipboard API, so when every automatic method fails we open a share
   sheet with the link in a visible input: the user can tap to select it
   or long-press to copy it manually. That works in any browser. */
(function () {
  var btn = document.getElementById('share-button');
  var toast = document.getElementById('share-toast');
  var sheet = document.getElementById('share-sheet');
  var sheetInput = document.getElementById('share-sheet-input');
  var sheetCopy = document.getElementById('share-sheet-copy');
  var sheetClose = document.getElementById('share-sheet-close');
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

  function openSheet() {
    if (!sheet || !sheetInput) {
      showToast('复制失败，长按地址栏复制链接分享');
      return;
    }
    sheetInput.value = location.href;
    sheet.hidden = false;
    sheetInput.focus();
    sheetInput.select();
  }

  function closeSheet() {
    if (sheet) sheet.hidden = true;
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
      openSheet();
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

  if (sheetCopy) {
    sheetCopy.addEventListener('click', function () {
      if (!sheetInput) return;
      sheetInput.focus();
      sheetInput.select();
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) { ok = false; }
      if (ok) {
        closeSheet();
        showCopied();
      } else {
        showToast('没复制上，长按链接手动复制');
      }
    });
  }

  if (sheetClose) sheetClose.addEventListener('click', closeSheet);
  if (sheet) {
    sheet.addEventListener('click', function (e) {
      if (e.target === sheet) closeSheet();
    });
  }
})();
