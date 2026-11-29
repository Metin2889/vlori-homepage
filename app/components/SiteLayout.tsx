import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  MessageSquare,
  Menu,
  LayoutDashboard,
  UserRound,
  LogOut,
  Bookmark,
  Plus,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useAuth } from "../helpers/useAuth";
import { getMeSummary } from "../endpoints/me/summary_GET.schema";
import { Button } from "./Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./DropdownMenu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./Sheet";
import { BrandMark } from "./BrandMark";
import { sapCatalog } from "../helpers/sapCatalog";
import styles from "./SiteLayout.module.css";

const NAV = [
  { to: "/projekte", label: "Projektsuche" },
  { to: "/berater", label: "Beratersuche" },
  { to: "/community", label: "Community" },
  { to: "/netzwerk", label: "Netzwerk" },
  { to: "/wissen", label: "Wissen & Events" },
];

export const SiteLayout = ({ children }: { children: React.ReactNode }) => {
  const { authState, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const user = authState.type === "authenticated" ? authState.user : null;

  const { data: summary } = useQuery({
    queryKey: ["me", "summary"],
    queryFn: () => getMeSummary(),
    enabled: !!user,
    refetchInterval: 5 * 60_000,
  });

  // Header gains a shadow once the page scrolls (passive listener, rAF-throttled).
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setScrolled(window.scrollY > 8));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className={styles.shell}>
      <a href="#main" className={styles.skipLink}>
        Zum Inhalt springen
      </a>
      <header className={`${styles.header} ${scrolled ? styles.headerScrolled : ""}`}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand} aria-label="vlori Startseite">
            <BrandMark />
          </Link>

          <nav className={styles.nav} aria-label="Hauptnavigation">
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navActive : ""}`}
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className={styles.actions}>
            {authState.type === "loading" ? (
              <div className={styles.authPlaceholder} />
            ) : user ? (
              <>
                {user.accountType === "company" && (
                  <Button asChild size="sm" variant="outline" className={styles.hideSm}>
                    <Link to="/projekte/neu">
                      <Plus /> Projekt
                    </Link>
                  </Button>
                )}
                <Link to="/nachrichten" className={styles.iconLink} aria-label="Nachrichten">
                  <MessageSquare size={19} />
                  {!!summary?.unreadMessages && <span className={styles.dot}>{summary.unreadMessages}</span>}
                </Link>
                <Link to="/benachrichtigungen" className={styles.iconLink} aria-label="Benachrichtigungen">
                  <Bell size={19} />
                  {!!summary?.unreadNotifications && (
                    <span className={styles.dot}>{summary.unreadNotifications}</span>
                  )}
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger className={styles.avatarBtn} aria-label="Benutzermenü">
                    <span className={styles.avatar}>{sapCatalog.initials(user.displayName)}</span>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className={styles.menu}>
                    <DropdownMenuLabel>
                      <div className={styles.menuName}>{user.displayName}</div>
                      <div className={styles.menuRole}>
                        {user.accountType === "company" ? "Unternehmenskonto" : "Beraterkonto"}
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => navigate("/dashboard")}>
                      <LayoutDashboard size={16} /> Launchpad
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => navigate("/profil/bearbeiten")}>
                      <UserRound size={16} /> {user.accountType === "company" ? "Unternehmensprofil" : "Mein Expertenprofil"}
                    </DropdownMenuItem>
                    {user.accountType === "consultant" ? (
                      <DropdownMenuItem onSelect={() => navigate("/uebersicht?tab=merkliste")}>
                        <Bookmark size={16} /> Merkliste
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem onSelect={() => navigate("/berater")}>
                        <Users size={16} /> Talentpool
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem onSelect={() => navigate("/info/regeln")}>
                      <ShieldCheck size={16} /> Community-Regeln
                    </DropdownMenuItem>
                    {user.role === "admin" && (
                      <DropdownMenuItem onSelect={() => navigate("/admin")}>
                        <ShieldCheck size={16} /> Moderation & Verwaltung
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={handleLogout}>
                      <LogOut size={16} /> Abmelden
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm" className={styles.hideSm}>
                  <Link to="/login">Anmelden</Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/registrieren">Kostenlos registrieren</Link>
                </Button>
              </>
            )}

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger className={styles.menuBtn} aria-label="Menü öffnen">
                <Menu size={22} />
              </SheetTrigger>
              <SheetContent side="right" className={styles.sheet}>
                <SheetTitle>Menü</SheetTitle>
                <nav className={styles.mobileNav} aria-label="Mobile Navigation">
                  {NAV.map((n) => (
                    <NavLink
                      key={n.to}
                      to={n.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) => `${styles.mobileLink} ${isActive ? styles.mobileActive : ""}`}
                    >
                      {n.label}
                    </NavLink>
                  ))}
                  {user && (
                    <>
                      <NavLink
                        to="/dashboard"
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) => `${styles.mobileLink} ${isActive ? styles.mobileActive : ""}`}
                      >
                        Launchpad
                      </NavLink>
                      <NavLink
                        to="/nachrichten"
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) => `${styles.mobileLink} ${isActive ? styles.mobileActive : ""}`}
                      >
                        Nachrichten
                      </NavLink>
                    </>
                  )}
                </nav>
                {!user && authState.type !== "loading" && (
                  <div className={styles.mobileCtas}>
                    <Button asChild>
                      <Link to="/registrieren" onClick={() => setMobileOpen(false)}>
                        Kostenlos registrieren
                      </Link>
                    </Button>
                    <Button asChild variant="outline">
                      <Link to="/login" onClick={() => setMobileOpen(false)}>
                        Anmelden
                      </Link>
                    </Button>
                  </div>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main id="main" className={styles.main}>
        {children}
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <BrandMark inverted />
            <p>
              Das deutschsprachige Netzwerk, in dem SAP-Karrieren aufblühen. Projekte, Expertinnen und Experten,
              Community – kostenlos, transparent und mit erklärbarem Matching.
            </p>
          </div>
          <div className={styles.footerCol}>
            <h3>Plattform</h3>
            <Link to="/projekte">Projektsuche</Link>
            <Link to="/berater">Beratersuche</Link>
            <Link to="/projekte/neu">Projekt veröffentlichen</Link>
            <Link to="/preise">Pakete &amp; Premium</Link>
          </div>
          <div className={styles.footerCol}>
            <h3>Community</h3>
            <Link to="/community">Beiträge &amp; Fragen</Link>
            <Link to="/netzwerk">Expertennetzwerk</Link>
            <Link to="/wissen">Wissen, News &amp; Events</Link>
            <Link to="/info/regeln">Community-Regeln</Link>
          </div>
          <div className={styles.footerCol}>
            <h3>Rechtliches</h3>
            <Link to="/info/impressum">Impressum</Link>
            <Link to="/info/datenschutz">Datenschutz</Link>
            <Link to="/info/agb">AGB</Link>
            <Link to="/info/kontakt">Kontakt</Link>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p className={styles.disclaimer}>
            vlori ist eine unabhängige Plattform und wird nicht von der SAP SE betrieben, gesponsert oder
            offiziell unterstützt. SAP, SAP Fiori, S/4HANA und weitere genannte Produktnamen sind Marken der SAP SE
            und werden ausschließlich beschreibend zur Kennzeichnung fachlicher Spezialisierungen verwendet.
          </p>
          <div className={styles.bottomRow}>
            <span>© {new Date().getFullYear()} vlori</span>
            <div className={styles.social}>
              <a href="https://www.linkedin.com" target="_blank" rel="noreferrer">LinkedIn</a>
              <a href="https://www.xing.com" target="_blank" rel="noreferrer">XING</a>
              <a href="https://www.youtube.com" target="_blank" rel="noreferrer">YouTube</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};