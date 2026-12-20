import site from './data/site.json';
import serviceData from './data/services.json';
import draftData from './data/drafts.json';
export type Service={id:string;name:string;slug:string;category:string;subcategory:string;template:string;status:string;active:boolean;shortIntro:string;description:string;sections:{title:string;body:string}[];image:string;gallery?:string[];alt:string;seoTitle?:string;seoDescription?:string};
export function readSite(){return site}
export function readServices(){return serviceData.services as Service[]}
export function readDrafts(){return draftData.services as Service[]}
export function publicServices(){return readServices().filter(s=>s.status==='published'&&s.active)}
export function categories(){return Array.from(new Set(publicServices().map(s=>s.category)))}
