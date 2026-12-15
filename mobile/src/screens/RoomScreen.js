import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { request } from '../api';
import { COLORS as C } from '../theme';

const ROOMS = ['Living room', 'Bedroom', 'Study', 'Dining room'];
const STYLES = ['Modern minimal', 'Scandinavian', 'Industrial', 'Bohemian'];
const PALETTES = [
  { name: 'Warm neutral', wall: '#EDE4D8', floor: '#C9A67A', main: '#B7A18D', accent: '#72866A' },
  { name: 'Soft grey', wall: '#E4E6EA', floor: '#B9B2A8', main: '#8D96A3', accent: '#D9A441' },
  { name: 'Sage green', wall: '#DDE5D6', floor: '#C4AE8D', main: '#8FA38A', accent: '#B87F62' },
  { name: 'Midnight blue', wall: '#D3D9E6', floor: '#A88F70', main: '#4A5A7D', accent: '#E0B15C' },
];
const STATUS_TEXT = {
  NOT_REQUESTED: 'Not requested yet',
  PENDING: 'Request recorded. Waiting for image generation (not connected yet).',
  COMPLETED: 'Completed',
  FAILED: 'Failed',
};

function Chips({ options, value, onChange }) {
  return (
    <View style={s.chipRow}>
      {options.map((o) => (
        <TouchableOpacity key={o} onPress={() => onChange(o)} style={[s.chip, value === o && s.chipOn]}>
          <Text style={[s.chipText, value === o && s.chipTextOn]}>{o}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function Chair({ side, p }) {
  const edge = side === 'left' ? { left: 0 } : { right: 0 };
  return (
    <View style={[s.abs, { bottom: 34, width: 28, height: 44 }, side === 'left' ? { left: '14%' } : { right: '14%' }]}>
      <View style={[s.abs, edge, { top: 0, width: 7, height: 30, backgroundColor: p.accent }]} />
      <View style={[s.abs, { bottom: 18, width: 28, height: 8, backgroundColor: p.accent }]} />
      <View style={[s.abs, { bottom: 0, left: 11, width: 5, height: 18, backgroundColor: p.main }]} />
    </View>
  );
}

function Furniture({ room, p }) {
  if (room === 'Bedroom') {
    return (
      <>
        <View style={[s.abs, { left: '20%', width: '48%', height: 70, bottom: 52, backgroundColor: p.main, borderRadius: 8 }]} />
        <View style={[s.abs, { left: '18%', width: '52%', height: 40, bottom: 34, backgroundColor: '#F7F2E9', borderRadius: 10 }]} />
        <View style={[s.abs, { left: '18%', width: '52%', height: 24, bottom: 34, backgroundColor: p.accent, borderRadius: 10 }]} />
        <View style={[s.abs, { right: '12%', width: 36, height: 34, bottom: 34, backgroundColor: p.main, borderRadius: 6 }]} />
        <View style={[s.abs, { right: '14%', width: 22, height: 20, bottom: 68, backgroundColor: p.accent, borderRadius: 10 }]} />
      </>
    );
  }
  if (room === 'Study') {
    return (
      <>
        <View style={[s.abs, { left: '16%', width: '50%', height: 8, bottom: 76, backgroundColor: p.main, borderRadius: 3 }]} />
        <View style={[s.abs, { left: '18%', width: 6, height: 42, bottom: 34, backgroundColor: p.main }]} />
        <View style={[s.abs, { left: '60%', width: 6, height: 42, bottom: 34, backgroundColor: p.main }]} />
        <View style={[s.abs, { left: '32%', width: 54, height: 34, bottom: 84, backgroundColor: '#2A2B33', borderRadius: 4 }]} />
        <View style={[s.abs, { right: '14%', width: 38, height: 8, bottom: 52, backgroundColor: p.accent }]} />
        <View style={[s.abs, { right: '14%', width: 8, height: 38, bottom: 52, backgroundColor: p.accent }]} />
        <View style={[s.abs, { right: '19%', width: 6, height: 18, bottom: 34, backgroundColor: p.main }]} />
      </>
    );
  }
  if (room === 'Dining room') {
    return (
      <>
        <View style={[s.abs, { left: '26%', width: '48%', height: 10, bottom: 70, backgroundColor: p.main, borderRadius: 5 }]} />
        <View style={[s.abs, { left: '29%', width: 6, height: 36, bottom: 34, backgroundColor: p.main }]} />
        <View style={[s.abs, { left: '67%', width: 6, height: 36, bottom: 34, backgroundColor: p.main }]} />
        <Chair side="left" p={p} />
        <Chair side="right" p={p} />
      </>
    );
  }
  return (
    <>
      <View style={[s.abs, { left: '18%', width: '56%', height: 26, bottom: 12, backgroundColor: p.accent, opacity: 0.35, borderRadius: 100 }]} />
      <View style={[s.abs, { left: '22%', width: '44%', height: 52, bottom: 52, backgroundColor: p.main, opacity: 0.85, borderRadius: 14 }]} />
      <View style={[s.abs, { left: '20%', width: '48%', height: 34, bottom: 34, backgroundColor: p.main, borderRadius: 12 }]} />
      <View style={[s.abs, { right: '10%', width: 34, height: 48, bottom: 62, backgroundColor: p.accent, borderRadius: 20 }]} />
      <View style={[s.abs, { right: '11%', width: 28, height: 26, bottom: 36, backgroundColor: '#B87F62', borderBottomLeftRadius: 7, borderBottomRightRadius: 7 }]} />
    </>
  );
}

export default function RoomScreen() {
  const [room, setRoom] = useState(ROOMS[0]);
  const [style, setStyle] = useState(STYLES[0]);
  const [palette, setPalette] = useState(0);
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const p = PALETTES[palette];
  const items = cart?.items || [];
  const status = cart?.visualization?.status || 'NOT_REQUESTED';

  const loadCart = useCallback(() => {
    let alive = true;
    (async () => {
      try {
        const r = await request('/api/cart');
        if (alive) setCart(r.data);
      } catch {
        if (alive) setCart(null);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);
  useFocusEffect(loadCart);

  const requestVisualization = async () => {
    if (!items.length) {
      return Alert.alert('Your cart is empty', 'Add at least one product from Search first.');
    }
    setBusy(true);
    try {
      const r = await request('/api/cart/visualize', { method: 'POST', body: '{}' });
      if (r.cart) setCart(r.cart);
      Alert.alert('Request recorded', 'Image generation is not connected yet, so no picture is produced for now.');
    } catch (e) {
      Alert.alert('Could not send request', e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={s.screen}>
      <ScrollView contentContainerStyle={s.content}>
        <Text style={s.eyebrow}>ROOM VISUALIZER</Text>
        <Text style={s.h1}>Imagine the space.</Text>
        <Text style={s.sub}>Pick a room, a style and a palette to preview a concept.</Text>

        <View style={[s.canvas, { backgroundColor: p.wall }]}>
          <View style={s.window} />
          <View style={[s.floor, { backgroundColor: p.floor }]} />
          <Furniture room={room} p={p} />
          <Text style={s.caption}>
            {room.toUpperCase()} · {style.toUpperCase()}
          </Text>
        </View>
        <Text style={s.hint}>Illustrative preview only. It is not an AI-generated image of your products.</Text>

        <Text style={s.label}>Room type</Text>
        <Chips options={ROOMS} value={room} onChange={setRoom} />

        <Text style={s.label}>Interior style</Text>
        <Chips options={STYLES} value={style} onChange={setStyle} />

        <Text style={s.label}>Colour palette</Text>
        <View style={s.chipRow}>
          {PALETTES.map((pal, i) => (
            <TouchableOpacity key={pal.name} onPress={() => setPalette(i)} style={[s.palette, palette === i && s.chipOn]}>
              <View style={s.dots}>
                {[pal.wall, pal.floor, pal.main, pal.accent].map((c) => (
                  <View key={c} style={[s.dot, { backgroundColor: c }]} />
                ))}
              </View>
              <Text style={[s.chipText, palette === i && s.chipTextOn]}>{pal.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={s.label}>Products from your cart</Text>
        {loading ? (
          <ActivityIndicator color={C.accent} style={{ margin: 12 }} />
        ) : items.length ? (
          <View style={s.chipRow}>
            {items.map((it) => (
              <View key={it.productId} style={s.itemChip}>
                <Text style={s.itemText}>
                  {it.name} × {it.quantity}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={s.muted}>No products in your cart yet. Add some from Search.</Text>
        )}

        <View style={s.note}>
          <Text style={s.noteTitle}>Visualization status</Text>
          <Text style={s.noteText}>{STATUS_TEXT[status] || status}</Text>
        </View>

        <TouchableOpacity onPress={requestVisualization} disabled={busy} style={[s.button, busy && { opacity: 0.5 }]}>
          <Text style={s.buttonText}>{busy ? 'Please wait…' : 'Request visualization'}</Text>
        </TouchableOpacity>
        <Text style={s.hint}>Your room, style and palette choices are not sent yet. Only the request is recorded.</Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.paper },
  content: { padding: 22, paddingBottom: 40 },
  abs: { position: 'absolute' },
  eyebrow: { color: C.accent, fontSize: 10, letterSpacing: 1.7, fontWeight: '800', marginBottom: 12 },
  h1: { color: C.ink, fontSize: 30, lineHeight: 36, fontWeight: '800', marginBottom: 10 },
  sub: { color: C.muted, fontSize: 14, lineHeight: 21, marginBottom: 20 },
  canvas: { height: 230, borderRadius: 20, overflow: 'hidden' },
  window: { position: 'absolute', top: 40, right: 22, width: 74, height: 70, backgroundColor: '#D6E5E8', borderWidth: 6, borderColor: '#F7F2E9', borderRadius: 4 },
  floor: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 62 },
  caption: { position: 'absolute', top: 14, left: 16, color: '#6B6258', fontSize: 9, letterSpacing: 1.4, fontWeight: '800' },
  hint: { color: C.muted, fontSize: 11, lineHeight: 16, marginTop: 8, marginBottom: 8 },
  label: { color: C.ink, fontSize: 12, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  muted: { color: C.muted, fontSize: 12, lineHeight: 18 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9 },
  chipOn: { borderColor: C.accent, backgroundColor: C.pale },
  chipText: { color: C.ink, fontSize: 12, fontWeight: '600' },
  chipTextOn: { color: C.accent },
  palette: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 10, alignItems: 'center', minWidth: 110 },
  dots: { flexDirection: 'row', marginBottom: 6 },
  dot: { width: 18, height: 18, borderRadius: 9, marginHorizontal: 2, borderWidth: 1, borderColor: C.line },
  itemChip: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  itemText: { color: C.ink, fontSize: 12 },
  note: { backgroundColor: '#F0EFEA', borderRadius: 16, padding: 16, marginTop: 22 },
  noteTitle: { color: C.ink, fontWeight: '800', fontSize: 13, marginBottom: 5 },
  noteText: { color: C.muted, fontSize: 12, lineHeight: 18 },
  button: { backgroundColor: C.accent, borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginTop: 16 },
  buttonText: { color: C.white, fontWeight: '800', fontSize: 14 },
});