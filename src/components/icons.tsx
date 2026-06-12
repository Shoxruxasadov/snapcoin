// Icon set traced 1:1 from the design prototype's inline SVGs.
import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

type IconProps = { color?: string; width?: number; height?: number };

export const SearchIcon = ({ color = '#3D4754', width = 17, height = 17 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 17 17" fill="none">
    <Circle cx={7} cy={7} r={5.5} stroke={color} strokeWidth={1.8} />
    <Path d="M11.5 11.5L15.5 15.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
  </Svg>
);

export const CameraIcon = ({ color = '#0E5B43', width = 19, height = 17 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 19 17" fill="none">
    <Rect x={1} y={3.5} width={17} height={12.5} rx={3} stroke={color} strokeWidth={1.8} />
    <Path d="M6 3.5L7.5 1H11.5L13 3.5" stroke={color} strokeWidth={1.8} strokeLinejoin="round" />
    <Circle cx={9.5} cy={9.5} r={3.2} stroke={color} strokeWidth={1.8} />
  </Svg>
);

export const GradeFrameIcon = ({ color = '#9A7724', width = 18, height = 18 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 18 18" fill="none">
    <Path
      d="M1 5V2.5C1 1.7 1.7 1 2.5 1H5M13 1H15.5C16.3 1 17 1.7 17 2.5V5M17 13V15.5C17 16.3 16.3 17 15.5 17H13M5 17H2.5C1.7 17 1 16.3 1 15.5V13"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
    />
    <Circle cx={9} cy={9} r={2.6} fill={color} />
  </Svg>
);

export const CrownIcon = ({ color = '#FFFFFF', width = 14, height = 13 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 14 13" fill="none">
    <Path d="M1 4L4 6.5L7 1L10 6.5L13 4L11.8 11H2.2L1 4Z" fill={color} />
  </Svg>
);

export const CheckIcon = ({ color = '#0E5B43', width = 11, height = 9 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 11 9" fill="none">
    <Path d="M1 4.5L4 7.5L10 1.5" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const CheckBoldIcon = ({ color = '#0E5B43', width = 14, height = 11 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 14 11" fill="none">
    <Path d="M1 5.5L5 9.5L13 1.5" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const TrendUpIcon = ({ color = '#8FE3C0', width = 10, height = 10 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 10 10" fill="none">
    <Path d="M5 9V1M5 1L1.5 4.5M5 1L8.5 4.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const CloseIcon = ({ color = '#FFFFFF', width = 13, height = 13 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 13 13" fill="none">
    <Path d="M1 1L12 12M12 1L1 12" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const HistoryIcon = ({ color = 'rgba(255,255,255,0.7)', width = 16, height = 16 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 16 16" fill="none">
    <Path
      d="M5.5 1H3C1.9 1 1 1.9 1 3V5.5M10.5 1H13C14.1 1 15 1.9 15 3V5.5M15 10.5V13C15 14.1 14.1 15 13 15H10.5M5.5 15H3C1.9 15 1 14.1 1 13V10.5"
      stroke={color}
      strokeWidth={1.6}
      strokeLinecap="round"
    />
    <Path d="M8 4.5V8L10 9.5" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
  </Svg>
);

export const GalleryIcon = ({ color = 'rgba(255,255,255,0.7)', width = 18, height = 16 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 18 16" fill="none">
    <Rect x={1} y={1} width={16} height={14} rx={2.5} stroke={color} strokeWidth={1.6} />
    <Circle cx={6} cy={6} r={1.8} fill={color} />
    <Path d="M1 11.5L5.5 8L10 12L13 9.5L17 12.5" stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
  </Svg>
);

export const BackIcon = ({ color = '#3D4754', width = 10, height = 16 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 10 16" fill="none">
    <Path d="M8.5 1.5L2 8L8.5 14.5" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const DotsIcon = ({ color = '#3D4754', width = 15, height = 4 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 15 4">
    <Circle cx={2} cy={2} r={1.7} fill={color} />
    <Circle cx={7.5} cy={2} r={1.7} fill={color} />
    <Circle cx={13} cy={2} r={1.7} fill={color} />
  </Svg>
);

export const PencilIcon = ({ color = '#98A1AE', width = 14, height = 14 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 14 14" fill="none">
    <Path d="M9.5 1.5L12.5 4.5L5 12H2V9L9.5 1.5Z" stroke={color} strokeWidth={1.6} strokeLinejoin="round" />
  </Svg>
);

export const ChevronRightIcon = ({ color = '#98A1AE', width = 8, height = 14 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 8 14" fill="none">
    <Path d="M1 1L7 7L1 13" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const PlusIcon = ({ color = '#FFFFFF', width = 13, height = 13 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 13 13" fill="none">
    <Path d="M6.5 1V12M1 6.5H12" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
  </Svg>
);

export const FilterIcon = ({ color = '#3D4754', width = 13, height = 12 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 13 12" fill="none">
    <Path d="M1 2H12M3 6H10M5 10H8" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
  </Svg>
);

export const SortIcon = ({ color = '#3D4754', width = 12, height = 13 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 12 13" fill="none">
    <Path
      d="M3.5 1V12M3.5 12L1 9.5M3.5 12L6 9.5M8.5 12V1M8.5 1L6 3.5M8.5 1L11 3.5"
      stroke={color}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const ExportIcon = ({ color = '#3D4754', width = 16, height = 16 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 16 16" fill="none">
    <Path d="M8 1V11M8 11L4.5 7.5M8 11L11.5 7.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M2 13.5H14" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
  </Svg>
);

export const LockIcon = ({ color = '#9A7724', width = 15, height = 19 }: IconProps) => (
  <Svg width={width} height={height} viewBox="0 0 15 19" fill="none">
    <Rect x={1} y={8} width={13} height={10} rx={2.5} stroke={color} strokeWidth={1.8} />
    <Path d="M4 8V5.5A3.5 3.5 0 0 1 11 5.5V8" stroke={color} strokeWidth={1.8} />
  </Svg>
);

export const HomeTabIcon = ({ color = '#98A1AE', fill = 'none', width = 22, height = 21 }: IconProps & { fill?: string }) => (
  <Svg width={width} height={height} viewBox="0 0 22 21" fill="none">
    <Path
      d="M2 9L11 1.5L20 9V19a1 1 0 0 1-1 1H14V14a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1V20H3a1 1 0 0 1-1-1V9Z"
      stroke={color}
      strokeWidth={1.9}
      strokeLinejoin="round"
      fill={fill}
    />
  </Svg>
);

export const CollectionTabIcon = ({ color = '#98A1AE', fill = 'none', width = 22, height = 19 }: IconProps & { fill?: string }) => (
  <Svg width={width} height={height} viewBox="0 0 22 19" fill="none">
    <Path
      d="M1 4.5A2.5 2.5 0 0 1 3.5 2H8L10 4.5H18.5A2.5 2.5 0 0 1 21 7V15.5A2.5 2.5 0 0 1 18.5 18H3.5A2.5 2.5 0 0 1 1 15.5V4.5Z"
      stroke={color}
      strokeWidth={1.9}
      strokeLinejoin="round"
      fill={fill}
    />
  </Svg>
);
