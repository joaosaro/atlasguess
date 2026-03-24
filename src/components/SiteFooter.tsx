export function SiteFooter() {
  return (
    <footer className="site-footer" aria-label="Site footer">
      <nav className="site-footer-nav" aria-label="Legal and site links">
        <a href="/" className="site-footer-link">
          Play
        </a>
        <a href="/about" className="site-footer-link">
          About
        </a>
        <a href="/privacy" className="site-footer-link">
          Privacy
        </a>
        <a href="/terms" className="site-footer-link">
          Terms
        </a>
        <a href="/legal" className="site-footer-link">
          Legal
        </a>
      </nav>
      <p className="site-footer-copy">
        Map mode uses OpenStreetMap contributors and CARTO tiles. Country
        boundary geometry is derived from Natural Earth.
      </p>
    </footer>
  )
}
