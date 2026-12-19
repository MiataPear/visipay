// VisiPay in Expo Go. The screens live in web/ and run inside a full-screen WebView.
// After changing anything in web/, run: npm run build-web
import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import html from './visipay-html';

function VisiPay() {
  const web = useRef(null);
  const insets = useSafeAreaInsets();
  const [ui, setUi] = useState({ dark: false, back: false });

  // Tell the page how much room the notch and the home bar need
  const spacing = `
    document.documentElement.style.setProperty('--sat', '${insets.top}px');
    document.documentElement.style.setProperty('--sab', '${insets.bottom}px');
    true;`;
  const sendSpacing = useCallback(() => web.current?.injectJavaScript(spacing), [spacing]);
  useEffect(sendSpacing, [sendSpacing]);

  // Android back button goes back inside VisiPay first, then leaves the app
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!ui.back) return false;
      web.current?.injectJavaScript(`document.querySelector('#main .top [data-act="back"]')?.click(); true;`);
      return true;
    });
    return () => sub.remove();
  }, [ui.back]);

  return (
    <View style={styles.fill}>
      <StatusBar style={ui.dark ? 'light' : 'dark'} />
      <WebView
        ref={web}
        source={{ html, baseUrl: 'https://localhost/' }}
        originWhitelist={['*']}
        style={styles.fill}
        onLoadEnd={sendSpacing}
        onMessage={(e) => setUi(JSON.parse(e.nativeEvent.data))}
        onContentProcessDidTerminate={() => web.current?.reload()}
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
        bounces={false}
        overScrollMode="never"
        textZoom={100}
        hideKeyboardAccessoryView
        domStorageEnabled
        setSupportMultipleWindows={false}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <VisiPay />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1, backgroundColor: '#F6F8F7' } });
