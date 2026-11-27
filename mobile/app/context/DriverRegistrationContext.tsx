import React, { createContext, useContext, useState, ReactNode } from "react";

/* -------------------- TYPES -------------------- */

type LicenseInfo = {
  number: string;
  type: string;
  dob: string;
  bloodGroup: string;
  licenseType:string,
  address: string;
  photoUrl: string;
  photoBase64: string;  //for cloudinary
};

type VehicleInfo = {
  category: string;
  capacityTon: number;
  numberPlatePhotoUrl: string;
  numberplate:string;
  photoBase64:string
};

type DriverData = {
  fullName: string;
  email: string;
  password: string;
  license: LicenseInfo;
  vehicle: VehicleInfo;
};

type DriverRegistrationContextType = {
  driverData: DriverData;
  setDriverData: React.Dispatch<React.SetStateAction<DriverData>>;
};

/* -------------------- CONTEXT -------------------- */

const DriverRegistrationContext =
  createContext<DriverRegistrationContextType | null>(null);

/* -------------------- PROVIDER -------------------- */

export const DriverRegistrationProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [driverData, setDriverData] = useState<DriverData>({
    fullName: "",
    email: "",
    password: "",
    license: {
      number: "",
      type: "",
      dob: "",
      bloodGroup: "",
      licenseType:"",
      address: "",
      photoUrl: "",
      photoBase64:""
    },
    vehicle: {
      category: "",
      capacityTon:0 ,
      numberPlatePhotoUrl: "",
      numberplate:"",
      photoBase64:""
    },
  });

  return (
    <DriverRegistrationContext.Provider
      value={{ driverData, setDriverData }}
    >
      {children}
    </DriverRegistrationContext.Provider>
  );
};

/* -------------------- HOOK -------------------- */

export const useDriverRegistration = () => {
  const context = useContext(DriverRegistrationContext);

  if (!context) {
    throw new Error(
      "useDriverRegistration must be used inside DriverRegistrationProvider"
    );
  }

  return context;
};
