import {
  AlarmClock,
  BatteryCharging,
  BellOff,
  Bluetooth,
  Camera,
  Eye,
  Flashlight,
  MapPin,
  Moon,
  Music,
  Nfc,
  Plane,
  Radio,
  RotateCw,
  Scan,
  Signal,
  Smartphone,
  Star,
  SunMedium,
  Vibrate,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import {SoundMode, TileIconId} from '../types/panel';

interface TileIconProps {
  icon: TileIconId;
  soundMode?: SoundMode;
  className?: string;
  strokeWidth?: number;
}

export function TileIcon({icon, soundMode = 'sound', className = 'w-5 h-5', strokeWidth = 2}: TileIconProps) {
  switch (icon) {
    case 'wifi':
      return <Wifi className={className} strokeWidth={strokeWidth} />;
    case 'bluetooth':
      return <Bluetooth className={className} strokeWidth={strokeWidth} />;
    case 'mobile_data':
      return <Signal className={className} strokeWidth={strokeWidth} />;
    case 'airplane':
      return <Plane className={className} strokeWidth={strokeWidth} />;
    case 'flashlight':
      return <Flashlight className={className} strokeWidth={strokeWidth} />;
    case 'sound':
      if (soundMode === 'vibrate') return <Vibrate className={className} strokeWidth={strokeWidth} />;
      if (soundMode === 'silent') return <VolumeX className={className} strokeWidth={strokeWidth} />;
      return <Volume2 className={className} strokeWidth={strokeWidth} />;
    case 'dnd':
      return <BellOff className={className} strokeWidth={strokeWidth} />;
    case 'rotation':
      return <RotateCw className={className} strokeWidth={strokeWidth} />;
    case 'location':
      return <MapPin className={className} strokeWidth={strokeWidth} />;
    case 'auto_brightness':
      return <SunMedium className={className} strokeWidth={strokeWidth} />;
    case 'battery_saver':
      return <BatteryCharging className={className} strokeWidth={strokeWidth} />;
    case 'screenshot':
      return <Scan className={className} strokeWidth={strokeWidth} />;
    case 'hotspot':
      return <Radio className={className} strokeWidth={strokeWidth} />;
    case 'nfc':
      return <Nfc className={className} strokeWidth={strokeWidth} />;
    case 'dark_mode':
      return <Moon className={className} strokeWidth={strokeWidth} />;
    case 'eye_comfort':
      return <Eye className={className} strokeWidth={strokeWidth} />;
    case 'music':
      return <Music className={className} strokeWidth={strokeWidth} />;
    case 'alarm':
      return <AlarmClock className={className} strokeWidth={strokeWidth} />;
    case 'camera':
      return <Camera className={className} strokeWidth={strokeWidth} />;
    case 'star':
      return <Star className={className} strokeWidth={strokeWidth} />;
    default:
      return <Smartphone className={className} strokeWidth={strokeWidth} />;
  }
}
