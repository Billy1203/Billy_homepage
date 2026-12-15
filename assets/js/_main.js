/* Article media. Native links remain usable without JavaScript. */
$(function () {
  var article = $("#main");
  article.fitVids();
  article.find(".article-body .page__content p > img:only-child").each(function () {
    if (this.closest("a, picture") || !this.getAttribute("src")) return;
    $(this).wrap($("<a>", { href: this.getAttribute("src"), "class": "image-popup" }));
  });
  article.find("a[href]").filter(function () {
    return /\.(jpe?g|png|gif|webp|avif)$/i.test(this.pathname);
  }).addClass("image-popup");

  function setupGallery() {
    var zh = document.documentElement.lang.startsWith("zh");
    article.find(".image-popup:visible").magnificPopup({
      type: "image",
      tClose: zh ? "关闭 (Esc)" : "Close (Esc)",
      tLoading: zh ? "图片加载中…" : "Loading image…",
      gallery: {
        enabled: true,
        tPrev: zh ? "上一张" : "Previous",
        tNext: zh ? "下一张" : "Next",
        tCounter: "%curr% / %total%",
        preload: [0, 1]
      },
      image: {
        tError: zh ? '<a href="%url%">打开原图</a>' : '<a href="%url%">Open original image</a>'
      },
      closeOnContentClick: true
    });
  }
  setupGallery();
  window.addEventListener("site-language-change", setupGallery);
});
