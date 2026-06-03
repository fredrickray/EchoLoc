import Svg, { Circle, Path } from 'react-native-svg';

type Props = {
  size?: number;
  color?: string;
};

export function LocationPinIcon({ size = 18, color = '#E11D48' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 22s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11z"
        fill={color}
      />
      <Circle cx="12" cy="11" r="2.5" fill="#FFFFFF" />
    </Svg>
  );
}
