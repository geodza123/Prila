import { BrandColors, Colors } from '@/constants/theme';
import { mixpanel } from '@/lib/mixpanel';
import React, { ErrorInfo } from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { IconSymbol } from './ui/icon-symbol';

interface Props {
    children: React.ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): State {
        // Update state so the next render will show the fallback UI.
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        // Log the error to Mixpanel
        mixpanel.trackError(error, true, {
            componentStack: errorInfo.componentStack,
            type: 'React Render Error'
        });
    }

    handleRestart = () => {
        // Usually, you'd want to reset the app state here or restart via Updates.reloadAsync()
        // For simplicity, we just clear the error state and try to re-render
        this.setState({ hasError: false, error: null });
    };

    render() {
        if (this.state.hasError) {
            // You can render any custom fallback UI
            return (
                <SafeAreaView style={styles.container}>
                    <View style={styles.content}>
                        <IconSymbol name="exclamationmark.triangle.fill" size={64} color={BrandColors.error} style={styles.icon} />
                        <Text style={styles.title}>Упс! Что-то пошло не так.</Text>
                        <Text style={styles.subtitle}>
                            Произошла непредвиденная ошибка. Мы уже отправили отчёт разработчикам.
                        </Text>

                        <TouchableOpacity style={styles.button} onPress={this.handleRestart}>
                            <Text style={styles.buttonText}>Попробовать снова</Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            );
        }

        return this.props.children;
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.dark.background,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    icon: {
        marginBottom: 24,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.dark.text,
        marginBottom: 12,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: Colors.dark.icon,
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 24,
    },
    button: {
        backgroundColor: BrandColors.primary,
        paddingHorizontal: 32,
        paddingVertical: 16,
        borderRadius: 12,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
