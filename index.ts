import 'react-native-gesture-handler';
import './src/core/bootstrap/hermesPolyfills';
import { registerRootComponent } from 'expo';

import App from './App';

registerRootComponent(App);
