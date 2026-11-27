import { Stack } from 'expo-router';
import { DriverRegistrationProvider } from '../context/DriverRegistrationContext';


export default function AuthLayout() {
  return (
    <DriverRegistrationProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="login" />
          <Stack.Screen name="signup" />
        </Stack>



    </DriverRegistrationProvider>
    
  );
}
