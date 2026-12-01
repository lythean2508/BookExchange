import type {ImgHTMLAttributes} from 'react';
import {useApiImage} from '@/hooks/useApiImage';
export function ApiImage({src,alt='',...props}:ImgHTMLAttributes<HTMLImageElement>){
 const resolved=useApiImage(src);
 return <img {...props} src={resolved} alt={alt} onError={event=>{event.currentTarget.onerror=null;event.currentTarget.src='/placeholder.svg';}}/>;
}
