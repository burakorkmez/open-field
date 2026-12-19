import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text as NativeText,
  View,
  type StyleProp,
  type ViewStyle,
  type TextStyle,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { photos, type Photo } from './catalog';

const icons = {
  explore: require('../assets/icons/explore.png'),
  library: require('../assets/icons/library.png'),
  plus: require('../assets/icons/plus.png'),
  close: require('../assets/icons/close.png'),
  next: require('../assets/icons/next.png'),
  arrow: require('../assets/icons/arrow.png'),
  check: require('../assets/icons/check.png'),
  image: require('../assets/icons/image.png'),
  video: require('../assets/icons/video.png'),
  search: require('../assets/icons/search.png'),
  play: require('../assets/icons/play.png'),
  user: require('../assets/icons/user.png'),
  spark: require('../assets/icons/spark.png'),
  swap: require('../assets/icons/swap.png'),
  tune: require('../assets/icons/tune.png'),
  download: require('../assets/icons/download.png'),
  share: require('../assets/icons/share.png'),
  star: require('../assets/icons/star.png'),
  mark: require('../assets/icons/mark.png'),
};
export type Glyph = keyof typeof icons;
export const lime = '#D5FC36',
  muted = '#ACADB4',
  bg = '#090A0C',
  surface = '#1B1C20',
  line = '#313238';
export const s = StyleSheet.create({
  fill: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    alignItems: 'center',
  },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  // Let the final row scroll above the floating iOS tab bar. Android reserves its own inset.
  tabEnd: { paddingBottom: Platform.OS === 'ios' ? 108 : 36 },
  page: { paddingHorizontal: 18, paddingBottom: 36, gap: 18 },
  panel: { backgroundColor: surface, borderRadius: 19, padding: 16, gap: 12 },
  text: { color: '#fafafa', fontSize: 15, fontWeight: '500' },
  title: { fontSize: 24, fontWeight: '700', letterSpacing: -0.8 },
  section: { fontSize: 20, fontWeight: '700', letterSpacing: -0.55 },
  label: { fontSize: 16, fontWeight: '600', letterSpacing: -0.25 },
  sub: { fontSize: 13, color: muted, fontWeight: '400' },
  input: { color: 'white', fontSize: 16, padding: 0, minHeight: 48, flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  round: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: surface,
  },
  footer: {
    padding: 16,
    gap: 9,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: line,
  },
});
export function Icon({
  name,
  color = 'white',
  size = 22,
  rotate = 0,
}: {
  name: Glyph;
  color?: string;
  size?: number;
  rotate?: number;
}) {
  return (
    <Image
      accessible={false}
      source={icons[name]}
      style={{
        width: size,
        height: size,
        tintColor: color,
        transform: [{ rotate: `${rotate}deg` }],
      }}
    />
  );
}
export function Text({
  children,
  style,
  sub = false,
}: {
  children: ReactNode;
  style?: StyleProp<TextStyle>;
  sub?: boolean;
}) {
  return (
    <NativeText style={[s.text, sub && s.sub, style]}>{children}</NativeText>
  );
}
type Action = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
};
export function Tap({
  label,
  onPress,
  disabled,
  selected,
  style,
  children,
}: Action & { children: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        { minHeight: 46, minWidth: 46, justifyContent: 'center' },
        style,
        pressed && { opacity: 0.72 },
        disabled && { opacity: 0.48 },
      ]}
    >
      {children}
    </Pressable>
  );
}
export function Button({
  icon,
  primary = false,
  ...props
}: Action & { icon?: Glyph; primary?: boolean }) {
  const color = primary ? bg : 'white';
  return (
    <Tap
      {...props}
      style={[
        s.row,
        s.center,
        {
          backgroundColor: primary ? lime : surface,
          borderRadius: 28,
          paddingVertical: 14,
          paddingHorizontal: 18,
          minHeight: 52,
        },
        props.style,
      ]}
    >
      {icon && <Icon name={icon} color={color} size={20} />}
      <Text style={[s.label, { color, flexShrink: 1, textAlign: 'center' }]}>
        {props.label}
      </Text>
    </Tap>
  );
}
export function Chips({
  items,
  value,
  onChange,
}: {
  items: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ gap: 7 }}
      style={{ flexGrow: 0 }}
    >
      {items.map((i) => (
        <Tap
          key={i}
          label={i}
          selected={i === value}
          onPress={() => onChange(i)}
        >
          <View
            style={{
              backgroundColor: i === value ? '#F4F4F6' : surface,
              borderRadius: 30,
              paddingHorizontal: 16,
              paddingVertical: 10,
            }}
          >
            <Text
              style={{
                color: i === value ? bg : '#c6c6ca',
                fontSize: 14,
                fontWeight: '600',
              }}
            >
              {i}
            </Text>
          </View>
        </Tap>
      ))}
    </ScrollView>
  );
}
export function Header({
  title,
  back,
  children,
}: {
  title: string;
  back?: () => void;
  children?: ReactNode;
}) {
  return (
    <View
      style={[
        s.row,
        { paddingHorizontal: 16, paddingVertical: 10, minHeight: 70 },
      ]}
    >
      {back ? (
        <Tap label="Back" onPress={back} style={s.round}>
          <Icon name="next" rotate={180} />
        </Tap>
      ) : (
        <Icon name="mark" color={lime} size={32} />
      )}
      <Text style={[s.title, s.fill, { fontSize: back ? 21 : 25 }]}>
        {title}
      </Text>
      {children}
    </View>
  );
}
export function Media({
  photo,
  animate = false,
  shade = true,
}: {
  photo: Photo;
  animate?: boolean;
  shade?: boolean;
}) {
  const zoom = useRef(new Animated.Value(0)).current;
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    if (!animate) return;
    let alive = true;
    const loop = Animated.loop(
      Animated.sequence(
        [1, 0].map((toValue) =>
          Animated.timing(zoom, {
            toValue,
            duration: 6500,
            useNativeDriver: true,
            isInteraction: false,
          }),
        ),
      ),
    );
    const motion = (reduced: boolean) => {
      if (!alive) return;
      loop.stop();
      if (!reduced) loop.start();
    };
    AccessibilityInfo.isReduceMotionEnabled().then(motion);
    const listener = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      motion,
    );
    return () => {
      alive = false;
      loop.stop();
      listener.remove();
    };
  }, [animate, zoom]);
  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        s.center,
        { overflow: 'hidden', backgroundColor: surface },
      ]}
    >
      {broken ? (
        <Text sub>Preview unavailable</Text>
      ) : (
        <Animated.Image
          source={photos[photo]}
          onError={() => setBroken(true)}
          accessible={false}
          style={{
            width: '100%',
            height: '100%',
            transform: [
              {
                scale: zoom.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 1.12],
                }),
              },
            ],
          }}
        />
      )}
      {shade && (
        <Image
          accessible={false}
          source={require('../assets/shade.png')}
          resizeMode="stretch"
          style={{ position: 'absolute', width: '100%', height: '100%' }}
        />
      )}
    </View>
  );
}
export function Frame({
  children,
  tab = false,
}: {
  children: ReactNode;
  tab?: boolean;
}) {
  return (
    <SafeAreaView
      edges={
        tab ? ['top', 'left', 'right'] : ['top', 'left', 'right', 'bottom']
      }
      style={[s.fill, { backgroundColor: bg }]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1, width: '100%', maxWidth: 720, alignSelf: 'center' }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {children}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const { height } = useWindowDimensions();
  const offset = useRef(new Animated.Value(32)).current;
  useEffect(() => {
    const entrance = Animated.timing(offset, {
      toValue: 0,
      duration: 230,
      useNativeDriver: true,
    });
    entrance.start();
    return () => entrance.stop();
  }, [offset]);
  return (
    <Modal transparent visible animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView
        style={{
          flex: 1,
          justifyContent: 'flex-end',
          backgroundColor: '#0009',
        }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable
          accessibilityLabel="Dismiss"
          accessibilityRole="button"
          onPress={close}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View
          accessibilityViewIsModal
          style={{
            maxHeight: height * 0.86,
            transform: [{ translateY: offset }],
            flexShrink: 1,
            backgroundColor: '#141518',
            borderTopLeftRadius: 30,
            borderTopRightRadius: 30,
            padding: 18,
            paddingTop: 10,
            paddingBottom: Platform.OS === 'android' ? 50 : 40,
            maxWidth: 720,
            width: '100%',
            alignSelf: 'center',
          }}
        >
          <View
            style={{
              width: 38,
              height: 4,
              backgroundColor: '#515157',
              alignSelf: 'center',
              borderRadius: 4,
              marginBottom: 10,
            }}
          />
          <View style={[s.between, { marginBottom: 12 }]}>
            <Text style={[s.title, s.fill]}>{title}</Text>
            <Tap label="Close" onPress={close} style={s.round}>
              <Icon name="close" size={19} />
            </Tap>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ gap: 10, paddingBottom: 6 }}
          >
            {children}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
