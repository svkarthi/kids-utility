import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { captureLocalError } from './logger';

type Props = {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
};

type State = {
  hasError: boolean;
  errorMessage: string;
  errorStack: string;
};

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, errorMessage: '', errorStack: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || String(error) || 'Something went wrong.',
      errorStack: error.stack ? error.stack.slice(0, 600) : '',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    captureLocalError({ error, componentStack: info.componentStack }, 'ErrorBoundary');
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '', errorStack: '' });
    this.props.onReset?.();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <View style={styles.container}>
        <Text style={styles.title}>{this.props.fallbackTitle ?? 'Oops! Let us try again.'}</Text>
        <Text style={styles.body}>{this.state.errorMessage}</Text>
        {this.state.errorStack ? (
          <ScrollView style={styles.stackBox}>
            <Text style={styles.stackText}>{this.state.errorStack}</Text>
          </ScrollView>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Try again"
          onPress={this.handleReset}
          style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        >
          <Text style={styles.buttonText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F2F9F6',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#10241B',
    marginBottom: 8,
    textAlign: 'center',
  },
  body: {
    fontSize: 15,
    color: '#4E6B5E',
    marginBottom: 16,
    textAlign: 'center',
    maxWidth: 360,
  },
  stackBox: {
    maxHeight: 160,
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#E6F4EE',
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  stackText: {
    fontSize: 11,
    color: '#334155',
    fontFamily: 'monospace',
  },
  button: {
    minWidth: 160,
    minHeight: 56,
    paddingHorizontal: 24,
    borderRadius: 16,
    backgroundColor: '#15803D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
