import { useState } from 'react';
import {
  Image,
  Platform,
  StyleSheet,
  Text as RNText,
  type StyleProp,
  type TextStyle,
} from 'react-native';

import { emojiToImageUrl } from '@/core/utils/emojiToImageUrl';
import { EmojiFallbackIcon } from '@/shared/components/icons/EmojiFallbackIcon';

type Props = {
  children: string;
  style?: StyleProp<TextStyle>;
};

// iOS 26 simulators fail to render emoji in RN Text ([?] boxes).
// Twemoji images are a temporary dev-build workaround — remove once simulator is patched.
const useEmojiImages = Platform.OS === 'ios' && __DEV__;

/**
 * Renders emoji reliably across platforms.
 * On iOS dev builds, native emoji in RN Text show as [?] boxes on iOS 26 simulators,
 * so we fall back to Twemoji images there instead. Remove once simulator is patched.
 */
export function Emoji({ children, style }: Props) {
  const flat = StyleSheet.flatten(style) ?? {};
  const fontSize = typeof flat.fontSize === 'number' ? flat.fontSize : 16;
  const [imageFailed, setImageFailed] = useState(false);

  if (useEmojiImages) {
    if (imageFailed) {
      return <EmojiFallbackIcon size={fontSize} />;
    }

    return (
      <Image
        source={{ uri: emojiToImageUrl(children) }}
        style={{ width: fontSize, height: fontSize }}
        onError={() => setImageFailed(true)}
        accessibilityLabel={children}
      />
    );
  }

  return (
    <RNText
      style={[
        {
          fontSize,
          lineHeight: fontSize * 1.15,
          fontFamily: Platform.OS === 'ios' ? 'Apple Color Emoji' : undefined,
        },
        style,
      ]}
    >
      {children}
    </RNText>
  );
}
