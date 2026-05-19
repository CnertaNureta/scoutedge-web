export interface PlayerSocialProfile {
  playerSlug: string
  teamSlug: string
  platforms: {
    instagram?: { handle: string; followers: string; recentEngagement: string }
    twitter?: { handle: string; followers: string; recentEngagement: string }
    tiktok?: { handle: string; followers: string; recentEngagement: string }
  }
  buzzScore: number // 0-100 social media buzz index
  recentPosts: { date: string; platform: string; summary: string; sentiment: 'positive' | 'neutral' | 'negative'; engagement: string }[]
  trending: boolean
}

/**
 * Social media profiles and recent activity for key World Cup 2026 players.
 * Buzz scores reflect pre-tournament social media activity and engagement.
 */
export const PLAYER_SOCIAL_DATA: PlayerSocialProfile[] = [
  {
    playerSlug: 'kylian-mbappe',
    teamSlug: 'france',
    platforms: {
      instagram: { handle: '@k.mbappe', followers: '120M', recentEngagement: '4.2M avg' },
      twitter: { handle: '@KMbappe', followers: '14.5M', recentEngagement: '180K avg' },
    },
    buzzScore: 97,
    recentPosts: [
      { date: '2026-05-28', platform: 'Instagram', summary: 'Training camp arrival with France squad', sentiment: 'positive', engagement: '6.8M likes' },
      { date: '2026-05-25', platform: 'Instagram', summary: 'Season recap at Real Madrid — 38 goals', sentiment: 'positive', engagement: '5.2M likes' },
      { date: '2026-05-20', platform: 'Twitter', summary: '"Ready for the World Cup. This time, we finish what we started."', sentiment: 'positive', engagement: '420K likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'vinicius-jr',
    teamSlug: 'brazil',
    platforms: {
      instagram: { handle: '@vinijr', followers: '62M', recentEngagement: '2.8M avg' },
      twitter: { handle: '@vinaborges', followers: '8.2M', recentEngagement: '95K avg' },
      tiktok: { handle: '@vinijr', followers: '18M', recentEngagement: '1.5M avg' },
    },
    buzzScore: 94,
    recentPosts: [
      { date: '2026-05-30', platform: 'Instagram', summary: 'Brazil training session — "Seleção mode activated"', sentiment: 'positive', engagement: '4.1M likes' },
      { date: '2026-05-22', platform: 'TikTok', summary: 'Skills compilation set to samba music', sentiment: 'positive', engagement: '12M views' },
    ],
    trending: true,
  },
  {
    playerSlug: 'jude-bellingham',
    teamSlug: 'england',
    platforms: {
      instagram: { handle: '@judebellingham', followers: '45M', recentEngagement: '2.1M avg' },
      twitter: { handle: '@BellsJude', followers: '4.8M', recentEngagement: '85K avg' },
    },
    buzzScore: 91,
    recentPosts: [
      { date: '2026-05-29', platform: 'Instagram', summary: 'England camp check-in — "Time to make history 🏴󠁧󠁢󠁥󠁮󠁧󠁿"', sentiment: 'positive', engagement: '3.8M likes' },
      { date: '2026-05-18', platform: 'Twitter', summary: 'Celebrating La Liga title win', sentiment: 'positive', engagement: '210K likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'erling-haaland',
    teamSlug: 'norway',
    platforms: {
      instagram: { handle: '@eraborgs', followers: '38M', recentEngagement: '1.5M avg' },
      twitter: { handle: '@ErlingHaaland', followers: '3.2M', recentEngagement: '55K avg' },
    },
    buzzScore: 89,
    recentPosts: [
      { date: '2026-05-27', platform: 'Instagram', summary: 'Norway qualifying celebration — "See you at the World Cup"', sentiment: 'positive', engagement: '2.8M likes' },
      { date: '2026-05-15', platform: 'Instagram', summary: 'PL Golden Boot with 42 goals', sentiment: 'positive', engagement: '3.1M likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'lionel-messi',
    teamSlug: 'argentina',
    platforms: {
      instagram: { handle: '@leomessi', followers: '510M', recentEngagement: '12M avg' },
      twitter: { handle: '@TeamMessi', followers: '11M', recentEngagement: '320K avg' },
    },
    buzzScore: 98,
    recentPosts: [
      { date: '2026-05-30', platform: 'Instagram', summary: '"One last dance? Vamos Argentina 🇦🇷"', sentiment: 'positive', engagement: '28M likes' },
      { date: '2026-05-20', platform: 'Instagram', summary: 'Training for final tournament appearance speculation', sentiment: 'neutral', engagement: '15M likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'pedri',
    teamSlug: 'spain',
    platforms: {
      instagram: { handle: '@pedri', followers: '22M', recentEngagement: '980K avg' },
    },
    buzzScore: 78,
    recentPosts: [
      { date: '2026-05-26', platform: 'Instagram', summary: 'Spain squad announcement — "Proud to represent"', sentiment: 'positive', engagement: '1.4M likes' },
    ],
    trending: false,
  },
  {
    playerSlug: 'florian-wirtz',
    teamSlug: 'germany',
    platforms: {
      instagram: { handle: '@florianwirtz', followers: '12M', recentEngagement: '620K avg' },
    },
    buzzScore: 82,
    recentPosts: [
      { date: '2026-05-28', platform: 'Instagram', summary: 'Germany training camp — new generation ready', sentiment: 'positive', engagement: '890K likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'christian-pulisic',
    teamSlug: 'usa',
    platforms: {
      instagram: { handle: '@cmpulisic', followers: '8.5M', recentEngagement: '420K avg' },
      twitter: { handle: '@cpulisic_10', followers: '2.8M', recentEngagement: '48K avg' },
    },
    buzzScore: 85,
    recentPosts: [
      { date: '2026-05-29', platform: 'Instagram', summary: '"Home World Cup. This is what we dreamed of. 🇺🇸"', sentiment: 'positive', engagement: '1.8M likes' },
      { date: '2026-05-22', platform: 'Twitter', summary: 'USMNT squad reveal reaction', sentiment: 'positive', engagement: '92K likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'lamine-yamal',
    teamSlug: 'spain',
    platforms: {
      instagram: { handle: '@laborgs', followers: '28M', recentEngagement: '1.8M avg' },
      tiktok: { handle: '@lamineyamal', followers: '15M', recentEngagement: '2.2M avg' },
    },
    buzzScore: 93,
    recentPosts: [
      { date: '2026-05-30', platform: 'TikTok', summary: 'Pre-World Cup dance with Spain teammates', sentiment: 'positive', engagement: '18M views' },
      { date: '2026-05-24', platform: 'Instagram', summary: 'La Liga stats — youngest ever to 20 goals', sentiment: 'positive', engagement: '3.2M likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'hiroki-ito',
    teamSlug: 'japan',
    platforms: {
      instagram: { handle: '@hirokiito', followers: '1.2M', recentEngagement: '45K avg' },
    },
    buzzScore: 58,
    recentPosts: [
      { date: '2026-05-25', platform: 'Instagram', summary: 'Bayern Munich season wrap + Japan WC prep', sentiment: 'positive', engagement: '62K likes' },
    ],
    trending: false,
  },
  // ── Brazil ────────────────────────────────────────────────────
  {
    playerSlug: 'rodrygo',
    teamSlug: 'brazil',
    platforms: {
      instagram: { handle: '@rodrygogoes', followers: '24M', recentEngagement: '1.1M avg' },
      twitter: { handle: '@rodrygogoes', followers: '3.4M', recentEngagement: '52K avg' },
    },
    buzzScore: 84,
    recentPosts: [
      { date: '2026-05-28', platform: 'Instagram', summary: 'Brazil pre-camp gym session in Granja Comary', sentiment: 'positive', engagement: '1.6M likes' },
      { date: '2026-05-19', platform: 'Instagram', summary: 'New Adidas boot drop photoshoot', sentiment: 'neutral', engagement: '980K likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'raphinha',
    teamSlug: 'brazil',
    platforms: {
      instagram: { handle: '@raphinha', followers: '18M', recentEngagement: '820K avg' },
      twitter: { handle: '@raphinha10', followers: '2.1M', recentEngagement: '38K avg' },
    },
    buzzScore: 81,
    recentPosts: [
      { date: '2026-05-27', platform: 'Instagram', summary: 'Barcelona end-of-season team photo upload', sentiment: 'positive', engagement: '1.3M likes' },
      { date: '2026-05-21', platform: 'Twitter', summary: 'Reposting Brazil squad call-up graphic', sentiment: 'positive', engagement: '110K likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'alisson',
    teamSlug: 'brazil',
    platforms: {
      instagram: { handle: '@alissonbecker', followers: '14M', recentEngagement: '520K avg' },
    },
    buzzScore: 72,
    recentPosts: [
      { date: '2026-05-26', platform: 'Instagram', summary: 'Family vacation pre-camp in Porto Alegre', sentiment: 'positive', engagement: '780K likes' },
      { date: '2026-05-15', platform: 'Instagram', summary: 'Liverpool season recap goalkeeper highlights', sentiment: 'positive', engagement: '920K likes' },
    ],
    trending: false,
  },
  // ── Argentina ─────────────────────────────────────────────────
  {
    playerSlug: 'julian-alvarez',
    teamSlug: 'argentina',
    platforms: {
      instagram: { handle: '@julianalvarez', followers: '21M', recentEngagement: '980K avg' },
      twitter: { handle: '@julianalvarez9', followers: '2.6M', recentEngagement: '44K avg' },
    },
    buzzScore: 87,
    recentPosts: [
      { date: '2026-05-29', platform: 'Instagram', summary: 'Argentina training kit unveil with squad', sentiment: 'positive', engagement: '1.8M likes' },
      { date: '2026-05-23', platform: 'Instagram', summary: 'Atletico Madrid season-end appreciation post', sentiment: 'positive', engagement: '1.4M likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'lautaro-martinez',
    teamSlug: 'argentina',
    platforms: {
      instagram: { handle: '@lautaromartinez', followers: '16M', recentEngagement: '720K avg' },
    },
    buzzScore: 80,
    recentPosts: [
      { date: '2026-05-28', platform: 'Instagram', summary: 'Inter Milan Serie A celebration carousel', sentiment: 'positive', engagement: '1.1M likes' },
      { date: '2026-05-20', platform: 'Instagram', summary: 'Argentina training camp arrival in Ezeiza', sentiment: 'positive', engagement: '890K likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'enzo-fernandez',
    teamSlug: 'argentina',
    platforms: {
      instagram: { handle: '@enzojfernandez', followers: '9.8M', recentEngagement: '420K avg' },
    },
    buzzScore: 74,
    recentPosts: [
      { date: '2026-05-26', platform: 'Instagram', summary: 'Chelsea season-end photo with family on pitch', sentiment: 'positive', engagement: '680K likes' },
      { date: '2026-05-18', platform: 'Instagram', summary: 'Charity foundation visit in Buenos Aires', sentiment: 'positive', engagement: '510K likes' },
    ],
    trending: false,
  },
  {
    playerSlug: 'alexis-mac-allister',
    teamSlug: 'argentina',
    platforms: {
      instagram: { handle: '@alemacallister', followers: '7.4M', recentEngagement: '310K avg' },
    },
    buzzScore: 70,
    recentPosts: [
      { date: '2026-05-25', platform: 'Instagram', summary: 'Liverpool teammates farewell to retiring captain', sentiment: 'neutral', engagement: '540K likes' },
      { date: '2026-05-17', platform: 'Instagram', summary: 'Argentina pre-camp media day portrait', sentiment: 'positive', engagement: '420K likes' },
    ],
    trending: false,
  },
  // ── France ────────────────────────────────────────────────────
  {
    playerSlug: 'antoine-griezmann',
    teamSlug: 'france',
    platforms: {
      instagram: { handle: '@antogriezmann', followers: '40M', recentEngagement: '1.6M avg' },
      twitter: { handle: '@AntoGriezmann', followers: '8.4M', recentEngagement: '95K avg' },
    },
    buzzScore: 83,
    recentPosts: [
      { date: '2026-05-29', platform: 'Instagram', summary: 'France camp check-in at Clairefontaine', sentiment: 'positive', engagement: '1.9M likes' },
      { date: '2026-05-20', platform: 'Instagram', summary: 'Gaming brand collab announcement', sentiment: 'neutral', engagement: '1.2M likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'ousmane-dembele',
    teamSlug: 'france',
    platforms: {
      instagram: { handle: '@o.dembele7', followers: '18M', recentEngagement: '760K avg' },
    },
    buzzScore: 78,
    recentPosts: [
      { date: '2026-05-28', platform: 'Instagram', summary: 'PSG end-of-season trophy lift photoshoot', sentiment: 'positive', engagement: '1.1M likes' },
      { date: '2026-05-22', platform: 'Instagram', summary: 'France squad jersey number reveal', sentiment: 'positive', engagement: '880K likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'william-saliba',
    teamSlug: 'france',
    platforms: {
      instagram: { handle: '@william.saliba', followers: '6.2M', recentEngagement: '280K avg' },
    },
    buzzScore: 68,
    recentPosts: [
      { date: '2026-05-27', platform: 'Instagram', summary: 'Arsenal defensive partnership season recap', sentiment: 'positive', engagement: '410K likes' },
      { date: '2026-05-19', platform: 'Instagram', summary: 'France pre-camp portrait in away kit', sentiment: 'positive', engagement: '340K likes' },
    ],
    trending: false,
  },
  // ── England ───────────────────────────────────────────────────
  {
    playerSlug: 'harry-kane',
    teamSlug: 'england',
    platforms: {
      instagram: { handle: '@harrykane', followers: '20M', recentEngagement: '840K avg' },
      twitter: { handle: '@HKane', followers: '5.6M', recentEngagement: '78K avg' },
    },
    buzzScore: 88,
    recentPosts: [
      { date: '2026-05-30', platform: 'Instagram', summary: 'Bayern Munich Bundesliga medal carousel', sentiment: 'positive', engagement: '1.7M likes' },
      { date: '2026-05-24', platform: 'Twitter', summary: 'England captain camp arrival post', sentiment: 'positive', engagement: '180K likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'bukayo-saka',
    teamSlug: 'england',
    platforms: {
      instagram: { handle: '@bukayosaka87', followers: '14M', recentEngagement: '720K avg' },
    },
    buzzScore: 82,
    recentPosts: [
      { date: '2026-05-29', platform: 'Instagram', summary: 'Arsenal supporters thank-you message after season', sentiment: 'positive', engagement: '1.3M likes' },
      { date: '2026-05-21', platform: 'Instagram', summary: 'Nike youth football clinic in London', sentiment: 'positive', engagement: '960K likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'phil-foden',
    teamSlug: 'england',
    platforms: {
      instagram: { handle: '@philfoden', followers: '10M', recentEngagement: '480K avg' },
    },
    buzzScore: 76,
    recentPosts: [
      { date: '2026-05-28', platform: 'Instagram', summary: 'Manchester City title parade photo dump', sentiment: 'positive', engagement: '820K likes' },
      { date: '2026-05-20', platform: 'Instagram', summary: 'England media day with new squad number', sentiment: 'positive', engagement: '690K likes' },
    ],
    trending: false,
  },
  {
    playerSlug: 'declan-rice',
    teamSlug: 'england',
    platforms: {
      instagram: { handle: '@declanrice', followers: '6.8M', recentEngagement: '310K avg' },
    },
    buzzScore: 72,
    recentPosts: [
      { date: '2026-05-27', platform: 'Instagram', summary: 'Arsenal season highlights compilation', sentiment: 'positive', engagement: '540K likes' },
      { date: '2026-05-22', platform: 'Instagram', summary: 'England training arrival at St Georges Park', sentiment: 'positive', engagement: '430K likes' },
    ],
    trending: false,
  },
  // ── Spain ─────────────────────────────────────────────────────
  {
    playerSlug: 'rodri',
    teamSlug: 'spain',
    platforms: {
      instagram: { handle: '@rodri', followers: '7.6M', recentEngagement: '360K avg' },
    },
    buzzScore: 75,
    recentPosts: [
      { date: '2026-05-28', platform: 'Instagram', summary: 'Manchester City midfielder return-to-fitness update', sentiment: 'positive', engagement: '620K likes' },
      { date: '2026-05-19', platform: 'Instagram', summary: 'Spain squad arrival at Las Rozas training base', sentiment: 'positive', engagement: '480K likes' },
    ],
    trending: false,
  },
  {
    playerSlug: 'nico-williams',
    teamSlug: 'spain',
    platforms: {
      instagram: { handle: '@nicowilliams', followers: '8.4M', recentEngagement: '420K avg' },
      tiktok: { handle: '@nicowilliams', followers: '3.2M', recentEngagement: '680K avg' },
    },
    buzzScore: 79,
    recentPosts: [
      { date: '2026-05-29', platform: 'TikTok', summary: 'Locker room dance with Athletic Bilbao teammates', sentiment: 'positive', engagement: '4.2M views' },
      { date: '2026-05-21', platform: 'Instagram', summary: 'Spain camp portrait with brother Inaki', sentiment: 'positive', engagement: '720K likes' },
    ],
    trending: true,
  },
  // ── Germany ───────────────────────────────────────────────────
  {
    playerSlug: 'jamal-musiala',
    teamSlug: 'germany',
    platforms: {
      instagram: { handle: '@jamalmusiala', followers: '11M', recentEngagement: '540K avg' },
    },
    buzzScore: 84,
    recentPosts: [
      { date: '2026-05-30', platform: 'Instagram', summary: 'Bayern Munich season-end carousel with squad', sentiment: 'positive', engagement: '920K likes' },
      { date: '2026-05-23', platform: 'Instagram', summary: 'Germany kit launch behind-the-scenes shoot', sentiment: 'positive', engagement: '760K likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'joshua-kimmich',
    teamSlug: 'germany',
    platforms: {
      instagram: { handle: '@jok_32', followers: '6.4M', recentEngagement: '280K avg' },
    },
    buzzScore: 70,
    recentPosts: [
      { date: '2026-05-27', platform: 'Instagram', summary: 'Germany captain pre-tournament press portrait', sentiment: 'positive', engagement: '480K likes' },
      { date: '2026-05-18', platform: 'Instagram', summary: 'Youth foundation charity fixture in Munich', sentiment: 'positive', engagement: '360K likes' },
    ],
    trending: false,
  },
  // ── Portugal ──────────────────────────────────────────────────
  {
    playerSlug: 'cristiano-ronaldo',
    teamSlug: 'portugal',
    platforms: {
      instagram: { handle: '@cristiano', followers: '650M', recentEngagement: '14M avg' },
      twitter: { handle: '@Cristiano', followers: '112M', recentEngagement: '480K avg' },
    },
    buzzScore: 96,
    recentPosts: [
      { date: '2026-05-30', platform: 'Instagram', summary: 'Portugal training camp arrival photo set', sentiment: 'positive', engagement: '22M likes' },
      { date: '2026-05-24', platform: 'Instagram', summary: 'CR7 lifestyle brand campaign launch', sentiment: 'neutral', engagement: '16M likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'bruno-fernandes',
    teamSlug: 'portugal',
    platforms: {
      instagram: { handle: '@brunofernandes', followers: '14M', recentEngagement: '620K avg' },
    },
    buzzScore: 76,
    recentPosts: [
      { date: '2026-05-28', platform: 'Instagram', summary: 'Manchester United season retrospective post', sentiment: 'neutral', engagement: '880K likes' },
      { date: '2026-05-22', platform: 'Instagram', summary: 'Portugal squad photo at Cidade do Futebol', sentiment: 'positive', engagement: '740K likes' },
    ],
    trending: false,
  },
  // ── Netherlands ───────────────────────────────────────────────
  {
    playerSlug: 'virgil-van-dijk',
    teamSlug: 'netherlands',
    platforms: {
      instagram: { handle: '@virgilvandijk', followers: '12M', recentEngagement: '520K avg' },
    },
    buzzScore: 77,
    recentPosts: [
      { date: '2026-05-29', platform: 'Instagram', summary: 'Liverpool captain end-of-season speech on Kop', sentiment: 'positive', engagement: '1.1M likes' },
      { date: '2026-05-20', platform: 'Instagram', summary: 'Netherlands captain pre-camp portrait', sentiment: 'positive', engagement: '780K likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'cody-gakpo',
    teamSlug: 'netherlands',
    platforms: {
      instagram: { handle: '@codygakpo', followers: '5.8M', recentEngagement: '260K avg' },
    },
    buzzScore: 68,
    recentPosts: [
      { date: '2026-05-26', platform: 'Instagram', summary: 'Liverpool teammates photo carousel post-season', sentiment: 'positive', engagement: '380K likes' },
      { date: '2026-05-18', platform: 'Instagram', summary: 'Netherlands camp arrival in Zeist', sentiment: 'positive', engagement: '290K likes' },
    ],
    trending: false,
  },
  // ── Belgium ───────────────────────────────────────────────────
  {
    playerSlug: 'kevin-de-bruyne',
    teamSlug: 'belgium',
    platforms: {
      instagram: { handle: '@kevindebruyne', followers: '24M', recentEngagement: '980K avg' },
    },
    buzzScore: 81,
    recentPosts: [
      { date: '2026-05-28', platform: 'Instagram', summary: 'Manchester City farewell montage from supporters', sentiment: 'neutral', engagement: '1.6M likes' },
      { date: '2026-05-21', platform: 'Instagram', summary: 'Belgium camp portrait in Tubize', sentiment: 'positive', engagement: '1.1M likes' },
    ],
    trending: true,
  },
  // ── Croatia ───────────────────────────────────────────────────
  {
    playerSlug: 'luka-modric',
    teamSlug: 'croatia',
    platforms: {
      instagram: { handle: '@lukamodric10', followers: '32M', recentEngagement: '1.4M avg' },
    },
    buzzScore: 85,
    recentPosts: [
      { date: '2026-05-30', platform: 'Instagram', summary: 'Croatia captain training session in Zagreb', sentiment: 'positive', engagement: '2.1M likes' },
      { date: '2026-05-22', platform: 'Instagram', summary: 'Foundation youth academy visit in Zadar', sentiment: 'positive', engagement: '1.5M likes' },
    ],
    trending: true,
  },
  // ── Japan ─────────────────────────────────────────────────────
  {
    playerSlug: 'takefusa-kubo',
    teamSlug: 'japan',
    platforms: {
      instagram: { handle: '@takekubo', followers: '4.2M', recentEngagement: '180K avg' },
    },
    buzzScore: 66,
    recentPosts: [
      { date: '2026-05-27', platform: 'Instagram', summary: 'Real Sociedad supporters thank-you message', sentiment: 'positive', engagement: '280K likes' },
      { date: '2026-05-19', platform: 'Instagram', summary: 'Japan camp arrival at JFA training center', sentiment: 'positive', engagement: '220K likes' },
    ],
    trending: false,
  },
  {
    playerSlug: 'kaoru-mitoma',
    teamSlug: 'japan',
    platforms: {
      instagram: { handle: '@kaoru.mitoma', followers: '3.6M', recentEngagement: '160K avg' },
    },
    buzzScore: 62,
    recentPosts: [
      { date: '2026-05-26', platform: 'Instagram', summary: 'Brighton season recap with teammates', sentiment: 'positive', engagement: '210K likes' },
      { date: '2026-05-18', platform: 'Instagram', summary: 'Japan pre-tournament media day portrait', sentiment: 'positive', engagement: '180K likes' },
    ],
    trending: false,
  },
  // ── South Korea ───────────────────────────────────────────────
  {
    playerSlug: 'son-heung-min',
    teamSlug: 'south-korea',
    platforms: {
      instagram: { handle: '@hm_son7', followers: '18M', recentEngagement: '820K avg' },
      twitter: { handle: '@SonHeungMin', followers: '2.4M', recentEngagement: '46K avg' },
    },
    buzzScore: 86,
    recentPosts: [
      { date: '2026-05-29', platform: 'Instagram', summary: 'Tottenham captain end-of-season Kop photo', sentiment: 'positive', engagement: '1.4M likes' },
      { date: '2026-05-22', platform: 'Instagram', summary: 'South Korea camp arrival at Paju NFC', sentiment: 'positive', engagement: '1.1M likes' },
    ],
    trending: true,
  },
  {
    playerSlug: 'kim-min-jae',
    teamSlug: 'south-korea',
    platforms: {
      instagram: { handle: '@kimminjae3', followers: '4.8M', recentEngagement: '210K avg' },
    },
    buzzScore: 64,
    recentPosts: [
      { date: '2026-05-26', platform: 'Instagram', summary: 'Bayern Munich season-end defenders photo', sentiment: 'positive', engagement: '310K likes' },
      { date: '2026-05-18', platform: 'Instagram', summary: 'South Korea defensive drills training clip', sentiment: 'positive', engagement: '240K likes' },
    ],
    trending: false,
  },
  // ── Mexico ────────────────────────────────────────────────────
  {
    playerSlug: 'santiago-gimenez',
    teamSlug: 'mexico',
    platforms: {
      instagram: { handle: '@santigimenez', followers: '5.4M', recentEngagement: '260K avg' },
    },
    buzzScore: 71,
    recentPosts: [
      { date: '2026-05-28', platform: 'Instagram', summary: 'Feyenoord supporters appreciation post', sentiment: 'positive', engagement: '420K likes' },
      { date: '2026-05-20', platform: 'Instagram', summary: 'El Tri training camp arrival at CAR', sentiment: 'positive', engagement: '380K likes' },
    ],
    trending: true,
  },
]

export function buildPlayerSocialKey(teamSlug: string, playerSlug: string): string {
  return `${teamSlug}::${playerSlug}`
}

export function buildPlayerSocialIndex(
  profiles: PlayerSocialProfile[] = PLAYER_SOCIAL_DATA
): Map<string, PlayerSocialProfile> {
  return new Map(
    profiles.map((profile) => [buildPlayerSocialKey(profile.teamSlug, profile.playerSlug), profile])
  )
}

const PLAYER_SOCIAL_INDEX = buildPlayerSocialIndex()

/** Get trending players sorted by buzz score */
export function getTrendingPlayers(limit = 10): PlayerSocialProfile[] {
  return [...PLAYER_SOCIAL_DATA]
    .sort((a, b) => b.buzzScore - a.buzzScore)
    .slice(0, limit)
}

/** Get social profile for a specific player */
export function getPlayerSocial(teamSlug: string, playerSlug: string): PlayerSocialProfile | undefined {
  return PLAYER_SOCIAL_INDEX.get(buildPlayerSocialKey(teamSlug, playerSlug))
}
