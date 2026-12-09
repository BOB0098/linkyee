/* Share button: native share sheet when available, otherwise copy the link. */
(function () {
  var btn = document.getElementById('share-button');
  if (!btn) return;

  var label = btn.querySelector('.share-label');

  function showCopied() {
    if (!label) return;
    var old = label.textContent;
    label.textContent = '已复制';
    setTimeout(function () { label.textContent = old; }, 1600);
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
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showCopied();
    } catch (e) { /* clipboard unavailable */ }
    document.body.removeChild(ta);
  }

  btn.addEventListener('click', function () {
    var meta = document.querySelector('meta[name="description"]');
    var data = {
      title: document.title,
      text: meta ? meta.content : document.title,
      url: location.href
    };
    if (navigator.share) {
      navigator.share(data).catch(function () { /* user cancelled */ });
      return;
    }
    copyLink();
  });
})();
