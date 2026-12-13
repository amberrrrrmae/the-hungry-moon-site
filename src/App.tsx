import { useEffect } from "react";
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

export default function App() {
  return (
    <AppProvider>
      <div className="stars-bg" />
      <Router />
      <Toast />
    </AppProvider>
  );
}
