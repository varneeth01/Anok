import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isIndexable } from '../src/seo/quality-gate';
import { canonicalUrl, safeJsonLd } from '../src/seo/metadata-engine';
import { breadcrumbSchema, tournamentSchema } from '../src/seo/schema-factory';
import { locales, taxonomy } from '../src/seo/global-taxonomy';

test('quality gate requires verified content and editorial approval',()=>{
 const empty={activeTournaments:0,verifiedVenues:0,localTeams:0,upcomingMatches:0};
 assert.equal(isIndexable(empty,true),false);
 assert.equal(isIndexable({...empty,activeTournaments:1},false),false);
 assert.equal(isIndexable({...empty,activeTournaments:1},true),true);
 assert.throws(()=>isIndexable({...empty,localTeams:-1},true));
});
test('canonical paths reject external redirects and preserve meaningful pagination',()=>{
 assert.equal(canonicalUrl('https://example.com','/events',2),'https://example.com/events?page=2');
 assert.throws(()=>canonicalUrl('https://example.com','//evil.example/'));
 assert.throws(()=>canonicalUrl('https://example.com','/events?utm_source=x'));
});
test('JSON-LD escapes script delimiters and schema has valid shape',()=>{
 const s=safeJsonLd({'text':'</script><script>alert(1)</script>'});assert.equal(s.includes('</script>'),false); assert.equal(JSON.parse(s).text,'</script><script>alert(1)</script>');
 assert.equal(breadcrumbSchema([{name:'Home',url:'https://example.com/'}]).itemListElement[0].position,1);
 assert.throws(()=>tournamentSchema({url:'https://example.com/event',name:'Game',startDate:'2027-01-01',organizer:'Organizer',location:{type:'online',url:'https://example.com'}}));
});
test('all supported locales have complete terminology',()=>{assert.equal(locales.length,16); for(const locale of locales) assert.ok(taxonomy[locale].tournaments && taxonomy[locale].scrims && taxonomy[locale].venues)});
