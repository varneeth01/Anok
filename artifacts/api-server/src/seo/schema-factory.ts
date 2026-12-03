type Breadcrumb = { name:string; url:string };
export function breadcrumbSchema(items:Breadcrumb[]) {
 if (!items.length) throw new Error('Breadcrumbs required');
 return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map((item,index)=>({'@type':'ListItem',position:index+1,name:item.name,item:item.url}))};
}
export type PublicTournament = {url:string;name:string;startDate:string;endDate?:string;organizer:string;location:{type:'online';url:string}|{type:'physical';name:string;address:string}};
export function tournamentSchema(event:PublicTournament) {
 if (!Number.isFinite(Date.parse(event.startDate)) || !/(?:Z|[+-]\d\d:\d\d)$/.test(event.startDate)) throw new Error('Event date must include timezone');
 if (event.endDate && (!Number.isFinite(Date.parse(event.endDate)) || !/(?:Z|[+-]\d\d:\d\d)$/.test(event.endDate) || Date.parse(event.endDate)<Date.parse(event.startDate))) throw new Error('Invalid event end date');
 return {'@context':'https://schema.org','@type':'SportsEvent','@id':`${event.url}#event`,url:event.url,name:event.name,startDate:event.startDate,...(event.endDate?{endDate:event.endDate}:{}),organizer:{'@type':'Organization',name:event.organizer},eventAttendanceMode:event.location.type==='online'?'https://schema.org/OnlineEventAttendanceMode':'https://schema.org/OfflineEventAttendanceMode',location:event.location.type==='online'?{'@type':'VirtualLocation',url:event.location.url}:{'@type':'Place',name:event.location.name,address:event.location.address}};
}
