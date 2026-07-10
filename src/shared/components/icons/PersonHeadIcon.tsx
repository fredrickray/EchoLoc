import Svg, { Circle, Path } from 'react-native-svg';

type Props = {
  size?: number;
  color?: string;
};

/**
 * A person bust silhouette (head + shoulders) designed to sit inside a circular
 * container with `overflow: hidden` so the shoulders read as a clipped bust,
 * mirroring a classic profile placeholder.
 */
export function PersonHeadIcon({ size = 24, color = '#16243A' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8.5" r="4.2" fill={color} />
      <Path d="M3 24c0-5.2 4-8.6 9-8.6s9 3.4 9 8.6z" fill={color} />
    </Svg>
  );
}
