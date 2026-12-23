/* Anti-détournement de clic : la page refuse de s'afficher dans un cadre d'un autre site.
   Utile sur GitHub Pages, qui n'applique pas les en-têtes X-Frame-Options et frame-ancestors. */
(function () {
  if (window.top === window.self) return;
  document.documentElement.style.display = "none";
  try { window.top.location.replace(window.self.location.href); } catch (e) { }
})();
