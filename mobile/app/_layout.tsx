import { Stack } from "expo-router";
import { AppProvider } from "./context/appcontext";
import './globals.css';
import { AuthProvider } from "./context/authContext";
import ErrorBoundary from "./component/ErrorBoundary";

export default function RootLayout() {
  return(
    <ErrorBoundary>
      <AuthProvider>

      <AppProvider>
        <Stack>

          <Stack.Screen  name="(tabs)" options={{headerShown:false}} />

          

      </Stack>



    </AppProvider>



    </AuthProvider>



    </ErrorBoundary>
    
    

      
)}
