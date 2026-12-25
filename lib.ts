import site from './data/site.json';
import serviceData from './data/services.json';
import draftData from './data/drafts.json';
import doctorData from './data/doctors.json';
export type ServiceSection={type?:'text'|'slider'|'image';title:string;body:string;images?:string[];caption?:string};
export type Service={id:string;name:string;slug:string;category:string;subcategory:string;template:string;status:string;active:boolean;shortIntro:string;description:string;sections:ServiceSection[];image:string;gallery?:string[];alt:string;seoTitle?:string;seoDescription?:string};
export type Doctor={id:string;name:string;department:string;qualifications:string;role:string;bio:string;registrationNumber?:string;council?:string;image?:string;active:boolean};
export function readSite(){return site}
export function readServices(){return serviceData.services as Service[]}
export function readDrafts(){return draftData.services as Service[]}
export function publicServices(){return readServices().filter(s=>s.status==='published'&&s.active)}
export function categories(){return Array.from(new Set(publicServices().map(s=>s.category)))}
export function readDoctors(){return doctorData.doctors as Doctor[]}
export function publicDoctors(){return readDoctors().filter(d=>d.active)}
