/* eslint-disable react-refresh/only-export-components */
import { LinkedInIcon } from './social/LinkedInIcon';
import { GitHubIcon } from './social/GitHubIcon';
import { TelegramIcon } from './social/TelegramIcon';
import { WhatsAppIcon } from './social/WhatsAppIcon';
import { EmailIcon } from './social/EmailIcon';
import { XIcon } from './social/XIcon';
import { YouTubeIcon } from './social/YouTubeIcon';
import { FacebookIcon } from './social/FacebookIcon';
import { InstagramIcon } from './social/InstagramIcon';

export interface PlatformStyle {
  bg: string;
  fg: string;
  rgb: string;
  hex: string;
}

export const PLATFORM_STYLES: Record<string, PlatformStyle> = {
  whatsapp:  { bg: '#25d366', fg: '#ffffff', rgb: '37, 211, 102', hex: '#16a34a' },
  telegram:  { bg: '#0088cc', fg: '#ffffff', rgb: '0, 136, 204',  hex: '#0284c7' },
  linkedin:  { bg: '#0a66c2', fg: '#ffffff', rgb: '10, 102, 194', hex: '#0a66c2' },
  github:    { bg: '#24292f', fg: '#ffffff', rgb: '51, 65, 85',   hex: '#1e293b' },
  email:     { bg: '#ffffff', fg: '#ea4335', rgb: '234, 67, 53',  hex: '#dc2626' },
  x:         { bg: '#0f172a', fg: '#ffffff', rgb: '15, 23, 42',   hex: '#0f172a' },
  youtube:   { bg: '#dc2626', fg: '#ffffff', rgb: '220, 38, 38',  hex: '#dc2626' },
  facebook:  { bg: '#1877f2', fg: '#ffffff', rgb: '24, 119, 242', hex: '#1877f2' },
  instagram: { bg: '#e1306c', fg: '#ffffff', rgb: '225, 48, 108', hex: '#e1306c' },
  kaggle:    { bg: '#20beff', fg: '#ffffff', rgb: '32, 190, 255', hex: '#0284c7' },
  discord:   { bg: '#5865f2', fg: '#ffffff', rgb: '88, 101, 242', hex: '#4f46e5' },
  custom:    { bg: '#06b6d4', fg: '#ffffff', rgb: '6, 182, 212',  hex: '#0891b2' },
};

export function resolvePlatform(platform: string, url = '', label = ''): string {
  const key = `${platform} ${url} ${label}`.toLowerCase();
  if (key.includes('whatsapp') || key.includes('wa.me')) return 'whatsapp';
  if (key.includes('telegram') || key.includes('t.me')) return 'telegram';
  if (key.includes('linkedin')) return 'linkedin';
  if (key.includes('github')) return 'github';
  if (key.includes('mailto:') || key.includes('email') || key.includes('gmail')) return 'email';
  if (key.includes('youtube') || key.includes('youtu.be')) return 'youtube';
  if (key.includes('facebook') || key.includes('fb.com')) return 'facebook';
  if (key.includes('instagram')) return 'instagram';
  if (key.includes('kaggle')) return 'kaggle';
  if (key.includes('discord')) return 'discord';
  if (platform === 'x' || key.includes('twitter.com') || key.includes('x.com')) return 'x';
  return PLATFORM_STYLES[platform] ? platform : 'custom';
}

export function SocialPlatformIcon({ platform, label }: { platform: string; label: string }) {
  switch (platform) {
    case 'whatsapp':  return <WhatsAppIcon />;
    case 'telegram':  return <TelegramIcon />;
    case 'linkedin':  return <LinkedInIcon />;
    case 'github':    return <GitHubIcon />;
    case 'email':     return <EmailIcon />;
    case 'x':         return <XIcon />;
    case 'youtube':   return <YouTubeIcon />;
    case 'facebook':  return <FacebookIcon />;
    case 'instagram': return <InstagramIcon />;
    default:          return <span className="font-mono text-xs font-black uppercase">{label.slice(0, 2)}</span>;
  }
}
