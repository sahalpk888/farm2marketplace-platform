import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiFetch } from "../utils/api";
import { connectSocket, disconnectSocket } from "../services/socket";


type License = {
  number: string;
  type?: string;
  licenseType?: string;
  dob?: string;
  bloodGroup?: string;
  address?: string;
  photoUrl?: string;
};

type Vehicle = {
  category: string;
  capacityTon: number;
  numberplate: string;
  numberPlatePhotoUrl?: string;
};


type Driver = {
  id: string;
  name: string;
  email: string;
  numberplate: string;
  license?: License;
  vehicle?: Vehicle;
  
};

type AuthContextType = {
  driver: Driver | null;
  loading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [driver, setDriver] = useState<Driver | null>(null);
  const [loading, setLoading] = useState(true);

  // 🔄 Auto-load driver on app start
  useEffect(() => {
    const loadDriver = async () => {
      const token = await AsyncStorage.getItem("driverToken");

      if (!token) {
        setDriver(null);
        setLoading(false);
        return;
      }

      try {
        const res = await apiFetch("/api/driver/driverauth", {}, token);
        const data = await res.json();

        if (data.success) {
          connectSocket(token);
          setDriver({
            id: data.driver._id,
            name: data.driver.fullName,
            email: data.driver.email,
            numberplate: data.driver.vehicle.numberplate,
            license: data.driver.license,
            vehicle: data.driver.vehicle,
          });
        } else {
          await AsyncStorage.removeItem("driverToken");
          setDriver(null);
        }
      } catch {
        setDriver(null);
      } finally {
        setLoading(false);
      }
    };

    loadDriver();
  }, []);

  // ✅ LOGIN
  const login = async (token: string) => {
    await AsyncStorage.setItem("driverToken", token);

    const res = await apiFetch("/api/driver/driverauth", {}, token);
    const data = await res.json();

    setDriver({
      id: data.driver._id,
      name: data.driver.fullName,
      email: data.driver.email,
      numberplate: data.driver.vehicle.numberplate,

     

      license: data.driver.license,
      vehicle: data.driver.vehicle,


    });
    connectSocket(token);
  };

  // ✅ LOGOUT
const logout = async () => {
  disconnectSocket();
  await AsyncStorage.removeItem("driverToken");
  setDriver(null);
};

  // ✅ FIX: useMemo prevents value object recreation
  const value = useMemo(
    () => ({ driver, loading, login, logout }),
    [driver, loading]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};