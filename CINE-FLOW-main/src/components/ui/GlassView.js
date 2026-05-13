import { BlurView } from 'expo-blur';
import { StyleSheet } from 'react-native';

const GlassView = ({ children, style, intensity = 20, tint = 'dark' }) => {
    return (
        <BlurView intensity={intensity} tint={tint} style={[styles.glass, style]}>
            {children}
        </BlurView>
    );
};

const styles = StyleSheet.create({
    glass: {
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
});

export default GlassView;
