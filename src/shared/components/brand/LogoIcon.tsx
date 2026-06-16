import Svg, { Circle, Line } from 'react-native-svg';

type Props = {
  size?: number;
  color?: string;
};

export function LogoIcon({ size = 40, color = '#FFFFFF' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <Circle cx="20" cy="20" r="16" stroke={color} strokeWidth={2.5} />
      <Circle cx="20" cy="20" r="6" fill={color} />
      <Line x1="20" y1="4" x2="20" y2="10" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
      <Line x1="20" y1="30" x2="20" y2="36" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
      <Line x1="4" y1="20" x2="10" y2="20" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
      <Line x1="30" y1="20" x2="36" y2="20" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
    </Svg>
  );
}
