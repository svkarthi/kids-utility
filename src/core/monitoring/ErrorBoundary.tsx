import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { captureLocalError, sanitizeDiagnosticText } from './logger';

type Props = {
  children: ReactNode;
  fallbackTitle?: string;
  onReset?: () => void;
  onGoHome?: () => void;
  /** Optional prop for parent-gated technical details (kept hidden from children by default). */
  allowTechnicalDetails?: boolean;
};

type State = {
  hasError: boolean;
  errorSummary: string;
  showDetails: boolean;
};

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, errorSummary: '', showDetails: false };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorSummary: sanitizeDiagnosticText(error, 140) || 'Unexpected error',
      showDetails: false,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    captureLocalError(
      `${error.name}: ${error.message} (${info.componentStack?.slice(0, 60) ?? ''})`,
      'ErrorBoundary',
    );
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorSummary: '', showDetails: false });
    this.props.onReset?.();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, errorSummary: '', showDetails: false });
    this.props.onGoHome?.();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <View style={styles.container}>
        <Text style={styles.title}>{this.props.fallbackTitle ?? 'Oops! Let us try again.'}</Text>
        <Text style={styles.body}>
          Something paused this screen. You can try again or head back Home safely.
        </Text>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Try again"
            testID="error-boundary-retry"
            onPress={this.handleReset}
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </Pressable>

          {this.props.onGoHome ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go Home"
              testID="error-boundary-home"
              onPress={this.handleGoHome}
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.buttonPressed]}
            >
              <Text style={styles.secondaryButtonText}>Home</Text>
            </Pressable>
          ) : null}
        </View>

        {this.props.allowTechnicalDetails && this.state.showDetails ? (
          <ScrollView style={styles.stackBox}>
            <Text style={styles.stackText}>{this.state.errorSummary}</Text>
          </ScrollView>
        ) : null}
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
    marginBottom: 20,
    textAlign: 'center',
    maxWidth: 360,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  stackBox: {
    marginTop: 18,
    maxHeight: 140,
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#E6F4EE',
    borderRadius: 12,
    padding: 12,
  },
  stackText: {
    fontSize: 11,
    color: '#334155',
    fontFamily: 'monospace',
  },
  button: {
    minWidth: 140,
    minHeight: 56,
    paddingHorizontal: 24,
    borderRadius: 16,
    backgroundColor: '#15803D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButton: {
    minWidth: 140,
    minHeight: 56,
    paddingHorizontal: 24,
    borderRadius: 16,
    backgroundColor: '#E6F4EE',
    borderWidth: 2,
    borderColor: '#15803D',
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
  secondaryButtonText: {
    color: '#14532D',
    fontSize: 16,
    fontWeight: '700',
  },
});
