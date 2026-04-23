import axios from "axios";

export const getRouteInfo = async (origin, destination) => {

    console.log("🔑 Key:", process.env.GOOGLE_API);
  console.log("📍 Origin:", origin);
  console.log("📍 Destination:", destination);
  const res = await axios.get(
    "https://maps.googleapis.com/maps/api/directions/json",
    {
      params: {
        origin: `${origin.lat},${origin.lng}`,
        destination: `${destination.lat},${destination.lng}`,
        mode: "driving",
        key: process.env.GOOGLE_API
      }
    }
  );

  const data = res.data;

  //if (data.status !== "OK") throw new Error("Route failed");

  if (data.status !== "OK") {
  console.error("❌ Google API response:", JSON.stringify(data, null, 2));
  throw new Error("Route failed");
}

  const leg = data.routes[0].legs[0];

  return {
    distanceText: leg.distance.text,
    durationText: leg.duration.text
  };
};