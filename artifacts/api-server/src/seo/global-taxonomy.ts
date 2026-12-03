export const locales = ['en-US','en-GB','en-IN','hi-IN','es-419','es-ES','pt-BR','ko-KR','ja-JP','zh-CN','ru-RU','ar-SA','id-ID','vi-VN','de-DE','fr-FR'] as const;
export type Locale = typeof locales[number];
export const intents = ['tournaments','scrims','lan-centers','teams','live-scores'] as const;
export type Intent = typeof intents[number];
export const taxonomy: Record<Locale, { tournaments:string; scrims:string; venues:string }> = {
 'en-US':{tournaments:'tournaments',scrims:'scrims',venues:'LAN centers'}, 'en-GB':{tournaments:'tournaments',scrims:'scrims',venues:'gaming centres'}, 'en-IN':{tournaments:'tournaments',scrims:'scrims and custom rooms',venues:'gaming cafes'},
 'hi-IN':{tournaments:'टूर्नामेंट',scrims:'स्क्रिम्स',venues:'गेमिंग कैफे'}, 'es-419':{tournaments:'torneos',scrims:'partidas de práctica',venues:'centros de gaming'}, 'es-ES':{tournaments:'torneos',scrims:'scrims',venues:'centros gaming'},
 'pt-BR':{tournaments:'campeonatos',scrims:'treinos',venues:'lan house'}, 'ko-KR':{tournaments:'대회',scrims:'스크림',venues:'PC방'}, 'ja-JP':{tournaments:'大会',scrims:'スクリム',venues:'ゲーミング施設'},
 'zh-CN':{tournaments:'赛事',scrims:'训练赛',venues:'网吧'}, 'ru-RU':{tournaments:'турниры',scrims:'pracc',venues:'компьютерный клуб'}, 'ar-SA':{tournaments:'بطولات',scrims:'مباريات تدريبية',venues:'مراكز الألعاب'},
 'id-ID':{tournaments:'turnamen',scrims:'scrim',venues:'warnet'}, 'vi-VN':{tournaments:'giải đấu',scrims:'đấu tập',venues:'phòng máy'}, 'de-DE':{tournaments:'Turniere',scrims:'Trainingsspiele',venues:'Gaming-Center'}, 'fr-FR':{tournaments:'tournois',scrims:'matchs d’entraînement',venues:'salles de jeux'}
};
export const globalGames = ['league-of-legends','counter-strike-2','valorant','dota-2','mobile-legends-bang-bang','pubg-mobile','honor-of-kings','free-fire','bgmi','rocket-league','fortnite','rainbow-six-siege','call-of-duty','overwatch-2','apex-legends','tekken-8','street-fighter-6','ea-sports-fc'] as const;
export function isLocale(value:string): value is Locale { return (locales as readonly string[]).includes(value); }
export function isIntent(value:string): value is Intent { return (intents as readonly string[]).includes(value); }
