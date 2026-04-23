// googleMapsLoader.js
let isLoading = false;
let isLoaded = false;
const callbacks = [];

export const loadGoogleMaps = () => {
  return new Promise((resolve, reject) => {
    // Already loaded
    if (window.google && window.google.maps && window.google.maps.places) {
      console.log("✅ Google Maps already loaded (from cache)");
      resolve();
      return;
    }

    // Currently loading, queue the callback
    if (isLoading) {
      console.log("⏳ Google Maps loading in progress, queueing callback");
      callbacks.push(resolve);
      return;
    }

    // Check if script tag already exists
    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
    if (existingScript) {
      console.log("📜 Found existing Google Maps script");
      
      // Check if script has already loaded (might have loaded before this was called)
      if (existingScript.hasAttribute('data-loaded') || window.google?.maps?.places) {
        console.log("✅ Script was already loaded");
        resolve();
        return;
      }
      
      isLoading = true;
      
      const onLoad = () => {
        console.log("✅ Existing script loaded");
        existingScript.setAttribute('data-loaded', 'true');
        isLoaded = true;
        isLoading = false;
        resolve();
        callbacks.forEach(cb => cb());
        callbacks.length = 0;
        existingScript.removeEventListener('load', onLoad);
        existingScript.removeEventListener('error', onError);
      };
      
      const onError = () => {
        console.error("❌ Existing script failed to load");
        isLoading = false;
        reject(new Error('Failed to load Google Maps'));
        existingScript.removeEventListener('load', onLoad);
        existingScript.removeEventListener('error', onError);
      };
      
      existingScript.addEventListener('load', onLoad);
      existingScript.addEventListener('error', onError);
      
      // Timeout fallback - if script was already loaded but event didn't fire
      setTimeout(() => {
        if (window.google?.maps?.places) {
          console.log("✅ Script detected via timeout check");
          onLoad();
        }
      }, 1000);
      
      return;
    }

    // Load the script
    console.log("🔄 Creating new Google Maps script tag");
    isLoading = true;
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_API}&libraries=places&loading=async`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      console.log("✅ Google Maps script loaded successfully");
      script.setAttribute('data-loaded', 'true');
      isLoaded = true;
      isLoading = false;
      resolve();
      callbacks.forEach(cb => cb());
      callbacks.length = 0;
    };

    script.onerror = () => {
      console.error("❌ Failed to load Google Maps script");
      isLoading = false;
      reject(new Error('Failed to load Google Maps'));
    };

    document.head.appendChild(script);
    console.log("📤 Google Maps script added to document head");
  });
};