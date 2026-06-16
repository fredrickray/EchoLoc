import Svg, { Circle, Line, Rect, Text as SvgText } from 'react-native-svg';

import { colors } from '@/core/theme';

type Props = {
  type: 'phone' | 'groups' | 'timer';
};

export function OnboardingIllustration({ type }: Props) {
  if (type === 'phone') {
    return (
      <Svg width={180} height={180} viewBox="0 0 180 180">
        <Rect x={50} y={20} width={80} height={120} rx={16} fill={colors.muted} />
        <Rect x={60} y={32} width={60} height={96} rx={10} fill="#fff" />
        <Circle cx={90} cy={65} r={20} fill={colors.teal} opacity={0.15} />
        <Circle cx={90} cy={65} r={10} fill={colors.teal} />
        <Rect x={75} y={92} width={30} height={4} rx={2} fill={colors.muted} />
        <Rect x={80} y={102} width={20} height={4} rx={2} fill={colors.muted} />
        <Rect x={65} y={118} width={50} height={16} rx={8} fill={colors.green} />
        <Rect x={72} y={124} width={36} height={4} rx={2} fill="#fff" />
      </Svg>
    );
  }

  if (type === 'groups') {
    return (
      <Svg width={180} height={180} viewBox="0 0 180 180">
        <Circle cx={90} cy={90} r={50} fill={colors.muted} />
        <Circle cx={90} cy={90} r={8} fill={colors.teal} />
        <Circle cx={90} cy={40} r={12} fill="#FFE4E4" />
        <Circle cx={130} cy={115} r={12} fill="#E0F2FE" />
        <Circle cx={50} cy={115} r={12} fill="#F0FDF4" />
        <Line x1={90} y1={52} x2={90} y2={82} stroke={colors.teal} strokeWidth={2} strokeDasharray="4 3" />
        <Line x1={119} y1={108} x2={98} y2={96} stroke={colors.teal} strokeWidth={2} strokeDasharray="4 3" />
        <Line x1={61} y1={108} x2={82} y2={96} stroke={colors.teal} strokeWidth={2} strokeDasharray="4 3" />
      </Svg>
    );
  }

  return (
    <Svg width={180} height={180} viewBox="0 0 180 180">
      <Circle cx={90} cy={90} r={54} fill={colors.muted} />
      <Circle cx={90} cy={90} r={54} fill="none" stroke={colors.border} strokeWidth={8} />
      <Circle
        cx={90}
        cy={90}
        r={54}
        fill="none"
        stroke={colors.green}
        strokeWidth={8}
        strokeLinecap="round"
        strokeDasharray="254"
        strokeDashoffset={100}
        rotation={-90}
        origin="90, 90"
      />
      <SvgText x={90} y={83} textAnchor="middle" fontSize={22} fontWeight="700" fill={colors.text}>
        1:23
      </SvgText>
      <SvgText x={90} y={100} textAnchor="middle" fontSize={12} fill={colors.textMuted}>
        hours left
      </SvgText>
      <Rect x={65} y={130} width={50} height={20} rx={10} fill={colors.danger} />
      <SvgText x={90} y={144} textAnchor="middle" fontSize={10} fontWeight="600" fill="#fff">
        STOP SHARING
      </SvgText>
    </Svg>
  );
}
