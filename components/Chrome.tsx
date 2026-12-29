"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { FiLogOut } from "react-icons/fi";
import { BiUser } from "react-icons/bi";
import { useReveal } from "@/components/motion";
import SideMenu from "@/components/side-menu";
import CircleMenu from "@/components/circle-menu";
import AuthModal from "@/components/auth-modal";
import { userAuth } from "@/lib/supabase";
import { usePathname } from "next/navigation";
import Switch from "@/components/ui/switch";
import { Footerdemo } from "@/components/ui/footer-section";
import { LOGO, EMAIL, PHONE, TEL, MAILING, FACTORY, LINKEDIN } from "@/lib/data";

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [auth, setAuth] = useState(false);
  const [user, setUser] = useState<{ name: string; email?: string }>();
  const [urlError, setUrlError] = useState("");
  const [resetting, setResetting] = useState(false);
  useReveal(path);
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const error = q.get("error_description") || new URLSearchParams(location.hash.slice(1)).get("error_description");
    if (q.has("reset")) setResetting(true);
    if (error) setUrlError(error);
    if (error || q.has("reset")) setAuth(true);
    const sub = userAuth?.onAuthStateChange((_, session) => {
      const u = session?.user;
      setUser(u && { name: u.user_metadata.full_name || u.user_metadata.name || u.email?.split("@")[0] || "Account", email: u.email });
    }).data.subscription;
    return () => sub?.unsubscribe();
  }, []);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    addEventListener("keydown", esc);
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", esc); };
  }, [open]);
  if (path.startsWith("/goldenanviladmin")) return null;
  const logout = () => { setOpen(false); userAuth?.signOut(); };
  const links = [["/", "Home"], ["/products", "Products"], ["/news", "News"], ["/downloads", "Downloads"], ["/careers", "Careers"], ["/contact-us", "Contact us"]];
  return (
    <header>
      <Link href="/" className="logo"><img src={LOGO} alt="" />Golden Anvil</Link>
      <nav>
        {links.map(([href, name]) => <Link key={href} href={href} className={path === href ? "on" : ""} aria-current={path === href ? "page" : undefined}>{name}</Link>)}
      </nav>
      <div className="actions">
        <Switch />
        {user ? (
          <CircleMenu name={user.name} path={path} onLogout={logout} />
        ) : (
          <button type="button" className="btn dark" onClick={() => setAuth(true)}>Log In</button>
        )}
        <button type="button" className="burger" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><Menu size={22} /></button>
      </div>
      <SideMenu open={open} onClose={() => setOpen(false)} links={links} path={path}>
        <div className="d-row">
          {user ? (
            <div><span className="avatar user"><BiUser size={18} /></span><span className="sm-user">{user.name}</span></div>
          ) : (
            <button type="button" className="btn" style={{ width: "auto" }} onClick={() => { setOpen(false); setAuth(true); }}>Log In</button>
          )}
          <div>
            <Switch />
            {user && <button type="button" className="d-icon" aria-label="Logout" onClick={logout}><FiLogOut size={18} /></button>}
          </div>
        </div>
      </SideMenu>
      {auth && (resetting || !user) && <AuthModal start={resetting ? "newpass" : "login"} error={urlError} onClose={() => { setAuth(false); setResetting(false); setUrlError(""); }} />}
    </header>
  );
}

export function Footer() {
  const isAdmin = usePathname().startsWith("/goldenanviladmin");
  if (isAdmin) return null;
  return <Footerdemo />;
}
