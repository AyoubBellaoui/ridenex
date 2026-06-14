import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const Stub = ({ style, children }) => (
  <View style={[styles.map, style]}>
    <Text style={styles.text}>Map not available on web</Text>
    {children}
  </View>
);

const MarkerStub = () => null;
const PolylineStub = () => null;

const styles = StyleSheet.create({
  map: {
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#555',
    fontSize: 13,
  },
});

export default Stub;
export const Marker = MarkerStub;
export const Polyline = PolylineStub;
export const PROVIDER_GOOGLE = null;
export const PROVIDER_DEFAULT = null;
