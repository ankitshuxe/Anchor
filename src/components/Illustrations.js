import React from 'react';
import Svg, { Path, Circle, Rect, Line, Ellipse } from 'react-native-svg';

export const ClarityIllustration = ({ theme, width = 260, height = 220 }) => {
  const ink = theme.text;
  const muted = theme.textSecondary;
  const bg = theme.background;
  const surface = theme.surface;
  const surfaceMuted = theme.surfaceMuted;
  const border = theme.border;
  const success = theme.success;
  const warning = theme.warning;
  const danger = theme.danger;

  return (
    <Svg width={width} height={height} viewBox="0 0 260 220" fill="none">
      {/* Soft organic backdrop */}
      <Circle cx={130} cy={110} r={86} fill={surface} />
      <Circle cx={42} cy={68} r={4} fill={border} />
      <Circle cx={216} cy={76} r={3} fill={border} />

      {/* Desk surface line */}
      <Line x1={32} y1={182} x2={228} y2={182} stroke={border} strokeWidth={2} strokeLinecap="round" />

      {/* Potted plant on left */}
      <Path d="M48 160 L68 160 L64 182 L52 182 Z" fill={surfaceMuted} stroke={ink} strokeWidth={1.6} strokeLinejoin="round" />
      <Path d="M58 160 C58 148, 46 140, 44 132 C52 132, 58 142, 58 154 Z" fill={success} opacity={0.85} />
      <Path d="M58 156 C58 142, 70 134, 72 126 C64 126, 58 136, 58 150 Z" fill={success} />

      {/* Large tilted checklist board */}
      <Rect x={80} y={54} width={88} height={116} rx={14} fill={bg} stroke={ink} strokeWidth={1.8} />
      {/* Clipboard clip */}
      <Rect x={108} y={46} width={32} height={14} rx={7} fill={ink} />
      <Circle cx={124} cy={53} r={2.5} fill={bg} />

      {/* Checklist items on board */}
      <Circle cx={98} cy={82} r={7} fill={success} />
      <Path d="M94.5 82 L97 84.5 L101.5 79.5" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      <Rect x={112} y={79} width={42} height={5.5} rx={2.75} fill={muted} opacity={0.45} />

      <Circle cx={98} cy={108} r={7} fill={bg} stroke={danger} strokeWidth={1.8} />
      <Rect x={112} y={105} width={44} height={5.5} rx={2.75} fill={ink} opacity={0.85} />

      <Circle cx={98} cy={134} r={7} fill={bg} stroke={warning} strokeWidth={1.8} />
      <Rect x={112} y={131} width={34} height={5.5} rx={2.75} fill={ink} opacity={0.65} />

      {/* Stylized character standing on right checking off list */}
      {/* Shadow */}
      <Ellipse cx={188} cy={182} rx={20} ry={4} fill={surfaceMuted} />
      {/* Legs */}
      <Path d="M182 142 L178 180" stroke={ink} strokeWidth={5.5} strokeLinecap="round" />
      <Path d="M194 142 L200 180" stroke={ink} strokeWidth={5.5} strokeLinecap="round" />
      {/* Shoes */}
      <Path d="M174 180 L182 180" stroke={ink} strokeWidth={4} strokeLinecap="round" />
      <Path d="M198 180 L206 180" stroke={ink} strokeWidth={4} strokeLinecap="round" />
      {/* Sweater / Torso */}
      <Path
        d="M174 102 C174 96, 202 96, 202 102 L206 144 L170 144 Z"
        fill={surfaceMuted}
        stroke={ink}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      {/* Left arm reaching to checklist with stylus */}
      <Path d="M174 108 L154 118 L146 108" stroke={ink} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      <Line x1={146} y1={108} x2={138} y2={104} stroke={success} strokeWidth={2.5} strokeLinecap="round" />
      {/* Right arm */}
      <Path d="M202 108 L214 128 L206 138" stroke={ink} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      {/* Head & hair */}
      <Circle cx={188} cy={80} r={14} fill={bg} stroke={ink} strokeWidth={1.8} />
      <Path d="M175 76 C176 62, 200 62, 202 76 C195 72, 182 72, 175 76 Z" fill={ink} />

      {/* Floating clock item top-right */}
      <Circle cx={206} cy={46} r={13} fill={bg} stroke={ink} strokeWidth={1.6} />
      <Path d="M206 39 L206 46 L211 49" stroke={warning} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

export const AwarenessIllustration = ({ theme, width = 260, height = 220 }) => {
  const ink = theme.text;
  const muted = theme.textSecondary;
  const bg = theme.background;
  const surface = theme.surface;
  const surfaceMuted = theme.surfaceMuted;
  const border = theme.border;
  const success = theme.success;
  const warning = theme.warning;
  const info = theme.info || theme.primary;

  return (
    <Svg width={width} height={height} viewBox="0 0 260 220" fill="none">
      {/* Soft ambient backdrop & sun arc */}
      <Circle cx={130} cy={108} r={86} fill={surface} />
      <Path d="M62 114 A 68 68 0 0 1 198 114" stroke={border} strokeWidth={2} strokeDasharray="6 6" />
      <Circle cx={130} cy={46} r={10} fill={warning} opacity={0.85} />

      {/* Floor mat */}
      <Rect x={58} y={176} width={144} height={8} rx={4} fill={surfaceMuted} stroke={ink} strokeWidth={1.5} />

      {/* Stylized meditating / mindful character in center */}
      {/* Crossed legs */}
      <Path
        d="M96 168 C96 154, 164 154, 164 168 C164 176, 96 176, 96 168 Z"
        fill={ink}
      />
      {/* Torso / Sweater */}
      <Path
        d="M110 108 C110 102, 150 102, 150 108 L156 156 L104 156 Z"
        fill={bg}
        stroke={ink}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      {/* Relaxed arms resting on knees */}
      <Path d="M110 112 L94 140 L106 160" stroke={ink} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M150 112 L166 140 L154 160" stroke={ink} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      {/* Head & hair bun */}
      <Circle cx={130} cy={70} r={8} fill={ink} />
      <Circle cx={130} cy={86} r={14} fill={bg} stroke={ink} strokeWidth={1.8} />
      <Path d="M117 82 C119 72, 141 72, 143 82 C136 78, 124 78, 117 82 Z" fill={ink} />
      {/* Calm closed eyes */}
      <Path d="M123 87 Q125.5 89 128 87" stroke={ink} strokeWidth={1.4} strokeLinecap="round" />
      <Path d="M132 87 Q134.5 89 137 87" stroke={ink} strokeWidth={1.4} strokeLinecap="round" />

      {/* Left item: Water bottle / Hydration habit */}
      <Rect x={42} y={136} width={20} height={40} rx={6} fill={bg} stroke={ink} strokeWidth={1.6} />
      <Rect x={47} y={130} width={10} height={6} rx={2} fill={ink} />
      <Rect x={45} y={154} width={14} height={18} rx={3} fill={info} opacity={0.8} />

      {/* Right item: Open book / Reading habit */}
      <Path
        d="M192 154 C192 148, 208 148, 210 154 C212 148, 228 148, 228 154 L228 174 C228 170, 212 170, 210 175 C208 170, 192 170, 192 174 Z"
        fill={bg}
        stroke={ink}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <Line x1={210} y1={154} x2={210} y2={175} stroke={ink} strokeWidth={1.4} />

      {/* Floating streak sprout / leaf top-left */}
      <Circle cx={62} cy={78} r={14} fill={bg} stroke={border} strokeWidth={1.3} />
      <Path d="M62 85 L62 72" stroke={success} strokeWidth={2} strokeLinecap="round" />
      <Path d="M62 78 C55 78, 53 72, 55 68 C60 68, 62 73, 62 78 Z" fill={success} />
      <Path d="M62 75 C69 75, 71 69, 69 65 C64 65, 62 70, 62 75 Z" fill={success} opacity={0.8} />
    </Svg>
  );
};

export const ActionIllustration = ({ theme, width = 260, height = 220 }) => {
  const ink = theme.text;
  const muted = theme.textSecondary;
  const bg = theme.background;
  const surface = theme.surface;
  const surfaceMuted = theme.surfaceMuted;
  const border = theme.border;
  const success = theme.success;
  const warning = theme.warning;
  const info = theme.info || theme.primary;

  return (
    <Svg width={width} height={height} viewBox="0 0 260 220" fill="none">
      {/* Soft ambient backdrop */}
      <Circle cx={130} cy={110} r={86} fill={surface} />

      {/* Subtle clouds */}
      <Path d="M44 74 C44 68, 54 68, 56 72 C60 68, 68 70, 68 74 Z" fill={bg} stroke={border} strokeWidth={1.2} />
      <Path d="M188 64 C188 59, 196 59, 198 62 C202 59, 208 61, 208 64 Z" fill={bg} stroke={border} strokeWidth={1.2} />

      {/* Back mountain peak */}
      <Path
        d="M84 180 L152 84 L224 180 Z"
        fill={surfaceMuted}
        stroke={border}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />

      {/* Main foreground mountain */}
      <Path
        d="M36 180 L114 74 L192 180 Z"
        fill={bg}
        stroke={ink}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />

      {/* Winding milestone trail up the mountain */}
      <Path
        d="M72 178 C88 162, 128 158, 124 142 C120 128, 92 124, 100 108 C105 98, 114 92, 114 74"
        stroke={muted}
        strokeWidth={2}
        strokeDasharray="5 5"
        strokeLinecap="round"
      />

      {/* Milestone checkpoint dots */}
      <Circle cx={88} cy={164} r={5} fill={success} stroke={bg} strokeWidth={1.5} />
      <Circle cx={118} cy={136} r={5} fill={success} stroke={bg} strokeWidth={1.5} />
      <Circle cx={102} cy={106} r={5} fill={warning} stroke={bg} strokeWidth={1.5} />

      {/* Summit Flag */}
      <Line x1={114} y1={74} x2={114} y2={38} stroke={ink} strokeWidth={2.2} strokeLinecap="round" />
      <Path d="M114 38 L144 47 L114 56 Z" fill={info} stroke={ink} strokeWidth={1.4} strokeLinejoin="round" />

      {/* Stylized character standing near summit */}
      {/* Legs */}
      <Path d="M138 110 L134 128" stroke={ink} strokeWidth={4.5} strokeLinecap="round" />
      <Path d="M148 110 L154 128" stroke={ink} strokeWidth={4.5} strokeLinecap="round" />
      {/* Jacket / Torso */}
      <Path
        d="M133 84 C133 80, 153 80, 153 84 L155 112 L131 112 Z"
        fill={ink}
        stroke={ink}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      {/* Raised arm cheering */}
      <Path d="M153 88 L168 72" stroke={ink} strokeWidth={4} strokeLinecap="round" />
      {/* Left arm */}
      <Path d="M133 88 L122 96" stroke={ink} strokeWidth={4} strokeLinecap="round" />
      {/* Head */}
      <Circle cx={143} cy={68} r={10.5} fill={bg} stroke={ink} strokeWidth={1.8} />
      <Path d="M133 65 C135 55, 151 55, 153 65 Z" fill={ink} />

      {/* Floating compass / target badge bottom-right */}
      <Circle cx={204} cy={156} r={16} fill={bg} stroke={ink} strokeWidth={1.5} />
      <Circle cx={204} cy={156} r={9} stroke={info} strokeWidth={1.6} />
      <Circle cx={204} cy={156} r={3} fill={info} />
    </Svg>
  );
};
