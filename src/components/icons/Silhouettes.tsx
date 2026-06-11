import maleUrl from '../../assets/male.png';
import femaleUrl from '../../assets/female.png';
import type { Gender } from '../../types';

interface Props {
  gender: Gender;
  className?: string;
}

export function Silhouette({ gender, className }: Props) {
  return gender === 'male' ? <MaleSilhouette className={className} /> : <FemaleSilhouette className={className} />;
}

export function MaleSilhouette({ className }: { className?: string }) {
  return <img src={maleUrl} className={className} alt="" aria-hidden="true" />;
}

export function FemaleSilhouette({ className }: { className?: string }) {
  return <img src={femaleUrl} className={className} alt="" aria-hidden="true" />;
}
