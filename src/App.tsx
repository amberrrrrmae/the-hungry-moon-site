import { Component, useEffect, type ErrorInfo, type ReactNode } from "react";
import { AppProvider, go, useApp, useRoute } from "./AppContext";
import { OperationsPortal } from "./admin/OperationsPortal";
import { Toast } from "./components/ui";
import { AccountSettings, EventReservation, HelpSupport, Notifications, Profile, Promotions } from "./screens/Account";
import { Dashboard, FoodDetail, MenuCatalog } from "./screens/Browse";
import { CustomerShell } from "./screens/CustomerShell";
import { Cart, Checkout, OrderHistory, OrderTracking } from "./screens/OrderFlow";
import { PortalLogin, SignIn, Storefront } from "./screens/Public";

function Router() {
  const route = useRoute();
  const { authed, guestTable, setGuestTable, toast } = useApp();
  const [path, query = ""] = route.split("?");

  useEffect(() => {
    if (path.startsWith("/qr/")) {
      const tbl = path.slice(4).replace(/\D/g, "") || "1";
      setGuestTable(tbl);
      toast(`Table ${tbl} detected via QR`);
      go("/app/menu");
      return;
    }
    const qp = new URLSearchParams(query);
    if (qp.get("table")) setGuestTable(qp.get("table")!.replace(/\D/g, "") || "1");
    if (path.startsWith("/app") && !authed && !guestTable && !qp.get("table")) go("/signin");
  }, [path, query, authed, guestTable, setGuestTable, toast]);

  if (path === "/" || path === "") return <Storefront />;
  if (path === "/signin") return <SignIn />;
  if (path === "/admin" || path === "/staff") return <PortalLogin portal="admin" />;
  if (path === "/kitchen") return <PortalLogin portal="kitchen" />;
  if (path === "/service") return <PortalLogin portal="service" />;
  if (path.startsWith("/ops")) return <OperationsPortal route={path} />;

  if (path.startsWith("/app")) {
    if (!authed && !guestTable) return null;
    let view = <Dashboard />;
    if (path === "/app/menu") view = <MenuCatalog query={query} />;
    else if (path.startsWith("/app/item/")) view = <FoodDetail id={path.slice(10)} query={query} />;
    else if (path === "/app/cart") view = <Cart />;
    else if (path === "/app/checkout") view = <Checkout query={query} />;
    else if (path.startsWith("/app/track/")) view = <OrderTracking id={path.slice(11)} />;
    else if (path === "/app/orders") view = <OrderHistory />;
    else if (path === "/app/promos") view = <Promotions />;
    else if (path === "/app/alerts") view = <Notifications />;
    else if (path === "/app/profile") view = <Profile />;
    else if (path === "/app/settings") view = <AccountSettings />;
    else if (path === "/app/events") view = <EventReservation />;
    else if (path === "/app/help") view = <HelpSupport />;
    return <CustomerShell route={route}>{view}</CustomerShell>;
  }

  return <Storefront />;
}

class ErrorBoundary extends Component<{ children: ReactNode }, { err: Error | null }> {
  state: { err: Error | null } = { err: null };
  static getDerivedStateFromError(err: Error) { return { err }; }
  componentDidCatch(err: Error, info: ErrorInfo) { console.error("[ui:boundary]", err, info); }
  render() {
    if (!this.state.err) return this.props.children;
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "var(--bg)", color: "var(--text)" }}>
        <div className="card" style={{ maxWidth: 460, padding: 28, display: "grid", gap: 14, textAlign: "center" }}>
          <span className="eyebrow">Display Interrupted</span>
          <h1 style={{ fontSize: 28 }}>Something went wrong</h1>
          <p className="muted" style={{ fontSize: 13 }}>{this.state.err.message}</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <button className="btn btn-g" onClick={() => window.location.reload()}>Reload Page</button>
            <button className="btn btn-o" onClick={() => { this.setState({ err: null }); go("/"); }}>Home</button>
          </div>
        </div>
      </div>
    );
  }
}

export default function App() {
  return (
    <AppProvider>
      <div className="stars-bg" />
      <ErrorBoundary>
        <Router />
      </ErrorBoundary>
      <Toast />
    </AppProvider>
  );
}
