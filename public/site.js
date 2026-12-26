/* Google haritası yalnızca ziyaretçi düğmeye bastığında yüklenir. */
(function () {
  "use strict";
  var h = document.getElementById("harita-ac");
  if (h) h.addEventListener("click", function () {
    var f = document.createElement("iframe");
    f.src = h.getAttribute("data-src");
    f.title = "Ankara Madeni Yağ depo konumu";
    f.referrerPolicy = "no-referrer-when-downgrade";
    h.parentNode.replaceWith(f);
  });
})();
