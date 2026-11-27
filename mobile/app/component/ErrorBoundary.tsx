import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.log('💥 ERROR BOUNDARY CAUGHT:', error);
    console.log('📍 Component Stack:', errorInfo.componentStack);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, padding: 20, backgroundColor: '#fff' }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: 'red', marginBottom: 20 }}>
            App Crashed 💥
          </Text>
          
          <ScrollView style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, marginBottom: 10 }}>
              Error: {this.state.error?.toString()}
            </Text>
            
            <Text style={{ fontSize: 12, color: '#666' }}>
              {this.state.errorInfo?.componentStack}
            </Text>
          </ScrollView>

          <TouchableOpacity
            onPress={() => this.setState({ hasError: false, error: null, errorInfo: null })}
            style={{ backgroundColor: '#3b82f6', padding: 15, borderRadius: 10, marginTop: 20 }}
          >
            <Text style={{ color: 'white', textAlign: 'center', fontSize: 16 }}>
              Try Again
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;