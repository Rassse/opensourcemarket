import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { DeliveryRequest, User } from "../types";
import { deliveryService } from "./deliveryService";

interface AppContextValue {
  user: User;
  deliveries: DeliveryRequest[];
  refreshDeliveries: () => Promise<void>;
  setUser: (user: User) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>({
    user_id: "user-001",
    username: "courier_mika",
    email: "mika@example.com",
    role: "courier",
    operating_region: "Finland",
    current_city: "Helsinki",
    search_radius_km: 25,
  });
  const [deliveries, setDeliveries] = useState<DeliveryRequest[]>([]);

  const refreshDeliveries = async () => setDeliveries(await deliveryService.list());

  useEffect(() => {
    void Promise.all([deliveryService.getUser(), deliveryService.list()]).then(([savedUser, rows]) => {
      setUser(savedUser);
      setDeliveries(rows);
    });
  }, []);

  const value = useMemo(() => ({ user, deliveries, refreshDeliveries, setUser }), [user, deliveries]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}