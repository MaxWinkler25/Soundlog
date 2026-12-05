/* Max’s Soundlog: a browser-based, shareable listening archive. */
(() => {
  'use strict';

  const IS_WIP = true;
  /* @wip-start */
  const WIP_PASSWORD = '7516';
  const WIP_SESSION_KEY = 'soundlog-preview-unlocked';
  /* @wip-end */

  const icons = {
    overview:'<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
    tracks:'<path d="M9 18V5l10-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    artists:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3.2 3.2 0 0 1 0 6.2M17 14a5 5 0 0 1 4 5v1"/>',
    albums:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".7" fill="currentColor" stroke="none"/>',
    history:'<path d="M3 12a9 9 0 1 0 2.4-6.1L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    story:'<path d="m12 3 1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7z"/><path d="M18.5 16.5 19 18l1.5.5-1.5.5-.5 1.5-.5-1.5L16.5 18l1.5-.5z"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M7 3v4M17 3v4M3 10h18"/>',
    close:'<path d="M6 6l12 12M18 6 6 18"/>',
    left:'<path d="m15 6-6 6 6 6"/>',
    right:'<path d="m9 6 6 6-6 6"/>',
    arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>',
    search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    play:'<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    external:'<path d="M13 5h6v6M19 5l-9 9"/><path d="M19 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    download:'<path d="M12 3v13m-4-4 4 4 4-4"/><path d="M4 16v2.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V16"/>',
    spark:'<path d="M12 3v3M12 18v3M4.9 4.9 7 7M17 17l2.1 2.1M3 12h3M18 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>'
  };
  const icon = (name, size = 16) => `<svg class="svg-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ''}</svg>`;

  const embeddedData = JSON.parse(document.getElementById('embedded-data').textContent || '{}');
  const coverCache = JSON.parse(document.getElementById('cached-covers').textContent || '{}');
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

  function savedLanguage() {
    try { return localStorage.getItem('soundlog-language') === 'de' ? 'de' : 'en'; } catch (_) { return 'en'; }
  }

  const state = {
    data: embeddedData,
    lang: savedLanguage(),
    view: 'overview',
    range: 'all',
    scope: null,
    query: '',
    sort: 'plays',
    page: 1,
    derived: null,
    warnings: [],
    dismissedWarning: false,
    dialog: null
  };
  let lastFocus = null;

  const messages = {
    en: {
      pageTitle:'Max’s Soundlog — My listening archive', description:'Explore the songs, artists, and albums Max has been listening to on Spotify.',
      skip:'Skip to content', mainNav:'Main navigation', brandHome:'Max’s Soundlog home',
      rangeLabel:'Date range', rangeTitle:'Ranges are measured back from the latest recorded date.', allDates:'All dates', last7:'Last 7 days', last30:'Last 30 days', latestMonth:'Latest month',
      themeLabel:'Color theme', themeSystem:'System', themeLight:'Light', themeDark:'Dark', languageLabel:'Language',
      navOverview:'Overview', navTracks:'Tracks', navArtists:'Artists', navAlbums:'Albums', navHistory:'History', navStory:'Story',
      eyebrow:'MAX’S LISTENING ARCHIVE', heroTitle:'A peek into <em>my listening.</em>',
      heroCopy:'Hey, I’m Max. This is the long way round my Spotify history — the songs I keep replaying, the artists I return to, and the days that had a soundtrack.',
      howNumbers:'How the numbers work',
      summaryAria:'Listening totals', statTime:'Time listened', statPlays:'Plays', statTracks:'Tracks', statArtists:'Artists',
      statTimeCaption:'across {days} recorded days', statPlaysCaption:'sum of play counts', statTracksCaption:'different tracks', statArtistsCaption:'different artists',
      partialCounts:'known counts only', unknown:'Unknown', unknownArtist:'Unknown artist', unknownAlbum:'Unknown album', notProvided:'Not provided',
      shapeTitle:'The shape of the season', shapeSub:'Every logged day, shaded by how much I listened.', shapeSubRange:'The selected range, day by day.',
      legendLess:'Less', legendMore:'More', noPlayback:'no playback recorded',
      highlightsTitle:'Highlights', highlightsSub:'A few things the numbers noticed.',
      loudestDay:'Loudest day', longestStreak:'Longest streak', onRepeat:'On repeat', topArtist:'Top artist',
      streakValue:'{n} days', streakValueOne:'1 day', streakMeta:'{start} – {end}', streakNone:'No runs yet',
      playedDays:'played on {n} days', playedDaysOne:'played on 1 day', shareOfPlays:'{pct} of all plays',
      artistsSection:'Artists on repeat', artistsSectionSub:'The ones I kept coming back to.',
      tracksSection:'Tracks on repeat', tracksSectionSub:'Songs that got the most spins.',
      albumsSection:'Albums worth keeping', albumsSectionSub:'The records behind the plays.',
      latestSection:'The latest days', latestSectionSub:'Where the log currently ends.',
      allArtists:'All artists', allTracks:'All tracks', allAlbums:'All albums', allHistory:'Full history',
      playsLabel:'plays', trackTime:'track time', daysLabel:'days',
      viewTracksTitle:'All tracks', viewTracksDesc:'Every song and episode in the archive, ranked by how often I played it.',
      viewArtistsTitle:'All artists', viewArtistsDesc:'Everyone who shows up in the log, with their plays, time, and share of the noise.',
      viewAlbumsTitle:'All albums', viewAlbumsDesc:'The records and shows behind the tracks, straight from the archive.',
      viewHistoryTitle:'Daily history', viewHistoryDesc:'The whole season, one logged day at a time.',
      countTracks:'{n} tracks', countArtists:'{n} artists', countAlbums:'{n} albums', countDays:'{n} days',
      searchTracks:'Search tracks, artists, albums…', searchArtists:'Search artists…', searchAlbums:'Search albums, artists…', searchHistory:'Search dates, tracks, artists…',
      search:'Search', sortBy:'Sort by', sortPlays:'Most plays', sortTime:'Most time', sortName:'Name A–Z', sortRecent:'Recently played', sortNewest:'Newest first', sortOldest:'Oldest first', sortPlayback:'Most playback',
      tableTrack:'Track', tableAlbum:'Album', tablePlays:'Plays', tableTime:'Time', dateLabel:'Date', detailsFor:'Details for {name}',
      emptyTitle:'Nothing here yet', emptySearch:'Try a different search.', emptyRange:'There are no entries in this range.',
      resultsOf:'{start}–{end} of {total}', previousPage:'Previous page', nextPage:'Next page', pageOf:'{page} / {pages}',
      allDaysGroup:'All days', historyMetric:'Playback is the original daily <code>playbackMs</code> value. Days with no reported value show a dash.',
      itemMetric:'Time is summed from each entry’s <code>ms</code> field and can differ from playback. * marks a partial total.',
      itemTrack:'Track', itemArtist:'Artist', itemAlbum:'Album', dialogItem:'Item details', close:'Close',
      itemPlays:'Plays', itemTime:'Time in log', itemDays:'Days in log', itemShare:'Share of plays',
      whenPlayed:'When it appeared', playedOn:'played on {n} of {total} logged days', originalData:'Original data', openSpotify:'Open in Spotify',
      metaKey:'JSON key', metaUri:'URI', metaImage:'Image', metaLatest:'Latest entry', metaMs:'Known item time',
      dayKicker:'DAILY LOG', dayPlayback:'Playback', dayPlays:'Plays', dayTracks:'Tracks', dayArtists:'Artists',
      dayTopTracks:'What I played', dayRaw:'Original JSON for this day', exploreDay:'See all tracks from this day', noTracksDay:'No track entries for this day.',
      scopeShowing:'Showing {date}', scopeClear:'Clear day', dismiss:'Dismiss',
      explainKicker:'UNDERSTANDING THE DATA', explainTitle:'What do the numbers mean?', gotIt:'Got it',
      explainHtml:'<p><strong>Playback</strong> is the sum of the daily <code>playbackMs</code> values. A reported zero stays zero, even when the day has track entries.</p><p><strong>Plays</strong> are the sum of each track or episode’s <code>count</code>. Tracks, artists, and albums are grouped by their original JSON keys, not only by name.</p><p><strong>Time in log</strong> is the sum of the <code>ms</code> values stored on an item. It can differ from playback and is not used as a substitute for it.</p><p>The calendar shades each day relative to the busiest day in the selected range. Days with a reported zero stay pale; missing values are treated as unknown, not as zero.</p><p>“Last 7 days” and “Last 30 days” count back from the latest date in Max’s file, not from today.</p>',
      footerNote:'Made by Max, for friends who love music.', footerNumbers:'Numbers explained', footerData:'Data through {date}', footerDisclaimer:'Listening stats aren’t live and may not include the most recent plays.',
      invalidRoot:'Expected a JSON object with dates as keys, such as "2026-08-03".', missingDates:'No valid dates found. Use dates in YYYY-MM-DD format as the top-level keys.',
      invalidDay:'{date} must contain a day object.', invalidCollection:'{date}.{type} must be an object keyed by an item ID or URI.', invalidEntry:'{date}.{type}[{key}] must be an object.',
      ignoredOne:'{count} top-level key was not a valid date and is not included in the views.', ignoredMany:'{count} top-level keys were not valid dates and are not included in the views.',
      invalidFile:'The published data.json could not be read. Showing the copy embedded in this page instead.',
      publishedUpdated:'The published data.json was loaded. Showing the latest copy.', emptyArchive:'There is no listening data to show yet.',
      previewBadge:'Preview', previewKicker:'WIP PREVIEW', previewTitle:'A working copy.', previewCopy:'This preview is the next version of the archive. Enter the password to take a look.', previewLabel:'Password', previewButton:'Continue', previewWrong:'That password is incorrect. Try again.', previewHint:'Preview build — things may move around.',
      storyKicker:'LISTENING STORY', storyCoverTitle:'The season,<br><em>in review.</em>', storyCoverCopy:'Six slides, one listening log. Every number comes straight from Max’s Spotify history.',
      storyTrackKicker:'MOST PLAYED TRACK', storyTrackCopy:'The one that got the most spins.', storyArtistKicker:'TOP ARTIST', storyArtistCopy:'The artist I kept coming back to.',
      storyAlbumKicker:'TOP ALBUM', storyAlbumCopy:'The record behind the plays.', storyDayKicker:'LOUDEST DAY', storyDayCopy:'The day the log peaked — and the longest run around it.',
      storyOutroKicker:'THAT’S THE LOG', storyOutroTitle:'Thanks for<br><em>listening.</em>', storyOutroCopy:'That’s the whole season in six slides. The full archive is waiting behind this one.', storyBack:'Back to the archive', storyNext:'Next slide', storyPrev:'Previous slide', storyClose:'Close story', storySlideOf:'{current} / {total}'
    },
    de: {
      pageTitle:'Max’ Soundlog — Mein Hörarchiv', description:'Entdecke die Songs, Künstler und Alben, die Max auf Spotify gehört hat.',
      skip:'Zum Inhalt springen', mainNav:'Hauptnavigation', brandHome:'Max’ Soundlog Startseite',
      rangeLabel:'Zeitraum', rangeTitle:'Zeiträume werden vom neuesten aufgezeichneten Datum aus gerechnet.', allDates:'Alle Daten', last7:'Letzte 7 Tage', last30:'Letzte 30 Tage', latestMonth:'Letzter Monat',
      themeLabel:'Darstellung', themeSystem:'System', themeLight:'Hell', themeDark:'Dunkel', languageLabel:'Sprache',
      navOverview:'Übersicht', navTracks:'Titel', navArtists:'Künstler', navAlbums:'Alben', navHistory:'Verlauf', navStory:'Story',
      eyebrow:'MAX’ HÖRARCHIV', heroTitle:'Ein Blick auf <em>meine Musik.</em>',
      heroCopy:'Hey, ich bin Max. Das hier ist der lange Weg durch meine Spotify-Historie – die Songs, die ich immer wieder höre, die Künstler, zu denen ich zurückkomme, und die Tage, die einen Soundtrack hatten.',
      howNumbers:'Wie die Zahlen funktionieren',
      summaryAria:'Hörtotale', statTime:'Gehört', statPlays:'Wiedergaben', statTracks:'Titel', statArtists:'Künstler',
      statTimeCaption:'an {days} aufgezeichneten Tagen', statPlaysCaption:'Summe aller Wiedergaben', statTracksCaption:'verschiedene Titel', statArtistsCaption:'verschiedene Künstler',
      partialCounts:'nur bekannte Angaben', unknown:'Unbekannt', unknownArtist:'Unbekannter Künstler', unknownAlbum:'Unbekanntes Album', notProvided:'Nicht angegeben',
      shapeTitle:'Die Form der Saison', shapeSub:'Jeder aufgezeichnete Tag, eingefärbt nach Hörzeit.', shapeSubRange:'Der gewählte Zeitraum, Tag für Tag.',
      legendLess:'Wenig', legendMore:'Viel', noPlayback:'keine Hörzeit erfasst',
      highlightsTitle:'Highlights', highlightsSub:'Ein paar Dinge, die den Zahlen aufgefallen sind.',
      loudestDay:'Lautester Tag', longestStreak:'Längste Serie', onRepeat:'Auf Repeat', topArtist:'Top-Künstler',
      streakValue:'{n} Tage', streakValueOne:'1 Tag', streakMeta:'{start} – {end}', streakNone:'Noch keine Serie',
      playedDays:'an {n} Tagen gehört', playedDaysOne:'an 1 Tag gehört', shareOfPlays:'{pct} aller Wiedergaben',
      artistsSection:'Künstler auf Repeat', artistsSectionSub:'Die, zu denen ich immer wieder zurückkomme.',
      tracksSection:'Titel auf Repeat', tracksSectionSub:'Songs mit den meisten Wiedergaben.',
      albumsSection:'Alben zum Behalten', albumsSectionSub:'Die Platten hinter den Wiedergaben.',
      latestSection:'Die letzten Tage', latestSectionSub:'Hier endet das Archiv gerade.',
      allArtists:'Alle Künstler', allTracks:'Alle Titel', allAlbums:'Alle Alben', allHistory:'Ganzer Verlauf',
      playsLabel:'Wiedergaben', trackTime:'Titeldauer', daysLabel:'Tage',
      viewTracksTitle:'Alle Titel', viewTracksDesc:'Jeder Song und jede Folge im Archiv, sortiert nach Wiedergaben.',
      viewArtistsTitle:'Alle Künstler', viewArtistsDesc:'Alle, die im Verlauf auftauchen – mit Wiedergaben, Zeit und Anteil am Ganzen.',
      viewAlbumsTitle:'Alle Alben', viewAlbumsDesc:'Die Platten und Shows hinter den Titeln, direkt aus dem Archiv.',
      viewHistoryTitle:'Täglicher Verlauf', viewHistoryDesc:'Die ganze Saison, ein aufgezeichneter Tag nach dem anderen.',
      countTracks:'{n} Titel', countArtists:'{n} Künstler', countAlbums:'{n} Alben', countDays:'{n} Tage',
      searchTracks:'Titel, Künstler, Alben suchen…', searchArtists:'Künstler suchen…', searchAlbums:'Alben, Künstler suchen…', searchHistory:'Datum, Titel, Künstler suchen…',
      search:'Suchen', sortBy:'Sortieren nach', sortPlays:'Meiste Wiedergaben', sortTime:'Meiste Zeit', sortName:'Name A–Z', sortRecent:'Zuletzt gehört', sortNewest:'Neueste zuerst', sortOldest:'Älteste zuerst', sortPlayback:'Meiste Hörzeit',
      tableTrack:'Titel', tableAlbum:'Album', tablePlays:'Wiedergaben', tableTime:'Dauer', dateLabel:'Datum', detailsFor:'Details zu {name}',
      emptyTitle:'Hier gibt es noch nichts', emptySearch:'Versuche einen anderen Suchbegriff.', emptyRange:'Für diesen Zeitraum gibt es keine Einträge.',
      resultsOf:'{start}–{end} von {total}', previousPage:'Vorherige Seite', nextPage:'Nächste Seite', pageOf:'{page} / {pages}',
      allDaysGroup:'Alle Tage', historyMetric:'Die Hörzeit ist der tägliche Originalwert <code>playbackMs</code>. Tage ohne Angabe zeigen einen Strich.',
      itemMetric:'Die Zeit ist die Summe der <code>ms</code>-Werte eines Eintrags und kann von der Hörzeit abweichen. * kennzeichnet eine unvollständige Summe.',
      itemTrack:'Titel', itemArtist:'Künstler', itemAlbum:'Album', dialogItem:'Details zum Eintrag', close:'Schließen',
      itemPlays:'Wiedergaben', itemTime:'Zeit im Archiv', itemDays:'Tage im Archiv', itemShare:'Anteil an Wiedergaben',
      whenPlayed:'Wann er lief', playedOn:'an {n} von {total} Tagen gehört', originalData:'Originaldaten', openSpotify:'In Spotify öffnen',
      metaKey:'JSON-Schlüssel', metaUri:'URI', metaImage:'Bild', metaLatest:'Neuester Eintrag', metaMs:'Bekannte Eintragsdauer',
      dayKicker:'TAGESPROTOKOLL', dayPlayback:'Hörzeit', dayPlays:'Wiedergaben', dayTracks:'Titel', dayArtists:'Künstler',
      dayTopTracks:'Was ich gehört habe', dayRaw:'Original-JSON für diesen Tag', exploreDay:'Alle Titel dieses Tages ansehen', noTracksDay:'Keine Titel für diesen Tag.',
      scopeShowing:'Daten für {date}', scopeClear:'Tag zurücksetzen', dismiss:'Ausblenden',
      explainKicker:'DIE DATEN VERSTEHEN', explainTitle:'Was bedeuten die Zahlen?', gotIt:'Verstanden',
      explainHtml:'<p><strong>Hörzeit</strong> ist die Summe der täglichen <code>playbackMs</code>-Werte. Eine gemeldete Null bleibt Null, auch wenn der Tag Titel enthält.</p><p><strong>Wiedergaben</strong> sind die Summe der <code>count</code>-Werte für Titel und Folgen. Titel, Künstler und Alben werden nach ihren ursprünglichen JSON-Schlüsseln gruppiert, nicht nur nach Namen.</p><p><strong>Zeit im Archiv</strong> ist die Summe der <code>ms</code>-Werte eines Eintrags. Sie kann von der Hörzeit abweichen und ersetzt sie nicht.</p><p>Der Kalender färbt jeden Tag relativ zum lautesten Tag im gewählten Zeitraum. Gemeldete Nullen bleiben blass; fehlende Werte gelten als unbekannt, nicht als Null.</p><p>„Letzte 7 Tage“ und „Letzte 30 Tage“ zählen rückwärts ab dem neuesten Datum in Max’ Datei, nicht ab heute.</p>',
      footerNote:'Von Max – für Freunde, die Musik lieben.', footerNumbers:'Zahlen erklärt', footerData:'Daten bis {date}', footerDisclaimer:'Die Hörstatistiken sind nicht live und enthalten möglicherweise nicht die neuesten Wiedergaben.',
      invalidRoot:'Erwartet wird ein JSON-Objekt mit Datumsangaben als Schlüssel, zum Beispiel "2026-08-03".', missingDates:'Keine gültigen Datumsangaben gefunden. Verwende YYYY-MM-DD als Schlüssel auf oberster Ebene.',
      invalidDay:'{date} muss ein Tagesobjekt enthalten.', invalidCollection:'{date}.{type} muss ein Objekt mit Eintrags-IDs oder URIs als Schlüssel sein.', invalidEntry:'{date}.{type}[{key}] muss ein Objekt sein.',
      ignoredOne:'{count} Schlüssel auf oberster Ebene ist kein gültiges Datum und wird nicht angezeigt.', ignoredMany:'{count} Schlüssel auf oberster Ebene sind keine gültigen Datumsangaben und werden nicht angezeigt.',
      invalidFile:'Die veröffentlichte data.json konnte nicht gelesen werden. Stattdessen wird die in der Seite eingebettete Kopie angezeigt.',
      publishedUpdated:'Die veröffentlichte data.json wurde geladen. Die aktuellste Kopie wird angezeigt.', emptyArchive:'Es gibt noch keine Hördaten.',
      previewBadge:'Vorschau', previewKicker:'WIP-VORSCHAU', previewTitle:'Eine Arbeitskopie.', previewCopy:'Diese Vorschau ist die nächste Version des Archivs. Gib das Passwort ein, um sie dir anzusehen.', previewLabel:'Passwort', previewButton:'Weiter', previewWrong:'Das Passwort stimmt nicht. Versuch es noch einmal.', previewHint:'Vorschau – hier kann sich noch alles bewegen.',
      storyKicker:'HÖRSTORY', storyCoverTitle:'Die Saison,<br><em>im Rückblick.</em>', storyCoverCopy:'Sechs Folien, ein Hörverlauf. Jede Zahl stammt direkt aus Max’ Spotify-Historie.',
      storyTrackKicker:'MEISTGEHÖRTER TITEL', storyTrackCopy:'Der Song mit den meisten Wiedergaben.', storyArtistKicker:'TOP-KÜNSTLER', storyArtistCopy:'Der Künstler, zu dem ich immer wieder zurückkomme.',
      storyAlbumKicker:'TOP-ALBUM', storyAlbumCopy:'Die Platte hinter den Wiedergaben.', storyDayKicker:'LAUTESTER TAG', storyDayCopy:'Der Tag mit der meisten Hörzeit – und die längste Serie drumherum.',
      storyOutroKicker:'DAS WAR DAS ARCHIV', storyOutroTitle:'Danke fürs<br><em>Zuhören.</em>', storyOutroCopy:'Das war die ganze Saison in sechs Folien. Das vollständige Archiv wartet hinter dieser hier.', storyBack:'Zurück zum Archiv', storyNext:'Nächste Folie', storyPrev:'Vorherige Folie', storyClose:'Story schließen', storySlideOf:'{current} / {total}'
    }
  };

  function tr(key, values = {}) {
    const template = messages[state.lang][key] ?? messages.en[key] ?? key;
    return String(template).replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? `{${name}}`));
  }
  function trh(key, values = {}) { return esc(tr(key, values)); }
  const locale = () => state.lang === 'de' ? 'de-DE' : 'en-US';
  const num = value => new Intl.NumberFormat(locale(), { maximumFractionDigits: 2 }).format(value || 0);
  const isObj = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const rawNumber = value => typeof value === 'number' && Number.isFinite(value) ? value : null;
  const posNumber = value => { const n = rawNumber(value); return n !== null && n >= 0 ? n : null; };

  function esc(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
  const decodeCache = new Map();
  function text(value) {
    const s = String(value ?? '');
    if (!s.includes('&')) return s;
    if (decodeCache.has(s)) return decodeCache.get(s);
    const area = document.createElement('textarea');
    // Escape literal < before decoding; the result is escaped again on insertion.
    area.innerHTML = s.replace(/</g, '&lt;');
    const decoded = area.value;
    if (decodeCache.size < 4000) decodeCache.set(s, decoded);
    return decoded;
  }
  const shown = (value, fallback = '—') => value === undefined || value === null || value === '' ? fallback : text(value);

  const dateObj = key => new Date(`${key}T00:00:00Z`);
  function validDate(key) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
    const d = dateObj(key);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === key;
  }
  function fmtDate(key, opts = { month: 'short', day: 'numeric', year: 'numeric' }) {
    return new Intl.DateTimeFormat(locale(), { ...opts, timeZone: 'UTC' }).format(dateObj(key));
  }
  const fmtLongDate = key => fmtDate(key, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const fmtMonth = key => new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${key}-01T00:00:00Z`));
  function fmtSpan(a, b) {
    if (!a || !b) return '';
    if (a === b) return fmtDate(a, { month: 'short', day: 'numeric' });
    const first = a.slice(0, 4) === b.slice(0, 4) ? fmtDate(a, { month: 'short', day: 'numeric' }) : fmtDate(a);
    return `${first} – ${fmtDate(b, { month: 'short', day: 'numeric', year: 'numeric' })}`;
  }
  function fmtRange(days) {
    if (!days.length) return tr('noDates');
    const a = days[0].date, b = days[days.length - 1].date;
    if (a === b) return fmtDate(a);
    const first = a.slice(0, 4) === b.slice(0, 4) ? fmtDate(a, { month: 'short', day: 'numeric' }) : fmtDate(a);
    return `${first} – ${fmtDate(b)}`;
  }

  function dur(ms, { seconds = true } = {}) {
    const n = positiveOrNull(ms);
    if (n === null) return tr('unknown');
    if (!n) return '0m';
    let s = Math.round(n / 1000);
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60); s %= 60;
    if (d) return `${d}d ${h}h`;
    if (h) return m ? `${h}h ${m}m` : `${h}h`;
    if (m) return seconds && s ? `${m}m ${s}s` : `${m}m`;
    return `${s}s`;
  }
  function positiveOrNull(value) {
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) return value;
    return null;
  }
  function exactMs(value) {
    const n = rawNumber(value);
    if (n === null) return tr('notProvided');
    return `${new Intl.NumberFormat(locale(), { maximumFractionDigits: 20 }).format(n)} ms`;
  }
  const pluralForms = {
    en: { day: ['day', 'days'], play: ['play', 'plays'], track: ['track', 'tracks'], artist: ['artist', 'artists'], album: ['album', 'albums'], entry: ['entry', 'entries'] },
    de: { day: ['Tag', 'Tage'], play: ['Wiedergabe', 'Wiedergaben'], track: ['Titel', 'Titel'], artist: ['Künstler', 'Künstler'], album: ['Album', 'Alben'], entry: ['Eintrag', 'Einträge'] }
  };
  function plural(count, key) {
    const pair = pluralForms[state.lang][key] || [key, key + 's'];
    return pair[count === 1 ? 0 : 1];
  }
  const countText = (count, key) => `${num(count)} ${plural(count, key)}`;
  function pct(part, total) {
    if (!total) return '0%';
    const value = part / total * 100;
    if (value > 0 && value < 1) return '<1%';
    return `${Math.round(value)}%`;
  }

  function validate(data) {
    if (!isObj(data)) throw new Error(tr('invalidRoot'));
    const keys = Object.keys(data), dates = keys.filter(validDate).sort();
    if (!dates.length) throw new Error(tr('missingDates'));
    for (const date of dates) {
      const day = data[date];
      if (!isObj(day)) throw new Error(tr('invalidDay', { date }));
      for (const type of ['tracks', 'artists', 'albums']) {
        if (day[type] === undefined || day[type] === null) continue;
        if (!isObj(day[type])) throw new Error(tr('invalidCollection', { date, type }));
        for (const [key, entry] of Object.entries(day[type])) {
          if (!isObj(entry)) throw new Error(tr('invalidEntry', { date, type, key }));
        }
      }
    }
    const ignored = keys.length - dates.length;
    return ignored ? [tr(ignored === 1 ? 'ignoredOne' : 'ignoredMany', { count: num(ignored) })] : [];
  }

  function allRecords() {
    return Object.keys(state.data).filter(validDate).sort().map(date => ({ date, raw: state.data[date] }));
  }
  function scopedRecords() {
    const records = allRecords();
    if (state.scope) return records.filter(record => record.date === state.scope);
    if (state.range === 'all' || !records.length) return records;
    const latest = records[records.length - 1].date;
    if (state.range === 'month') return records.filter(record => record.date.slice(0, 7) === latest.slice(0, 7));
    const min = dateObj(latest).getTime() - (Number(state.range) - 1) * 86400000;
    return records.filter(record => dateObj(record.date).getTime() >= min);
  }
  function dayInfo({ date, raw }) {
    const tracks = isObj(raw.tracks) ? Object.values(raw.tracks) : [];
    const counts = tracks.map(entry => posNumber(entry.count));
    const plays = counts.reduce((sum, value) => sum + (value === null ? 0 : value), 0);
    const unknown = counts.filter(value => value === null).length;
    return {
      date, raw,
      playback: posNumber(raw.playbackMs),
      plays,
      playsKnown: !counts.length || counts.some(value => value !== null),
      unknownCounts: unknown,
      tracks: tracks.length,
      artists: Object.keys(isObj(raw.artists) ? raw.artists : {}).length,
      albums: Object.keys(isObj(raw.albums) ? raw.albums : {}).length
    };
  }
  function aggregate(type, records) {
    const map = new Map();
    for (const { date, raw } of records) {
      const bucket = isObj(raw[type]) ? raw[type] : {};
      for (const [key, entry] of Object.entries(bucket)) {
        if (!isObj(entry)) continue;
        let item = map.get(key);
        if (!item) {
          item = { key, type, name: '', artist: '', album: '', imageUrl: '', uri: undefined, count: 0, countKnown: 0, unknownCounts: 0, ms: 0, knownMs: 0, unknownMs: 0, days: [], occurrences: [], latest: entry, lastDate: date, firstDate: date };
          map.set(key, item);
        }
        for (const field of ['name', 'artist', 'album', 'imageUrl']) {
          if (entry[field] !== undefined && entry[field] !== null && String(entry[field]) !== '') item[field] = entry[field];
        }
        if (hasOwn(entry, 'uri')) item.uri = entry.uri;
        const plays = posNumber(entry.count), ms = posNumber(entry.ms);
        if (plays === null) item.unknownCounts++; else { item.count += plays; item.countKnown++; }
        if (ms === null) item.unknownMs++; else { item.ms += ms; item.knownMs++; }
        item.days.push(date);
        item.occurrences.push({ date, raw: entry });
        item.latest = entry;
        item.lastDate = date;
      }
    }
    return Array.from(map.values());
  }
  function derive(records = scopedRecords()) {
    const days = records.map(dayInfo);
    const tracks = aggregate('tracks', records);
    const artists = aggregate('artists', records);
    const albums = aggregate('albums', records);
    const playbackValues = days.map(day => day.playback);
    return {
      records, days, tracks, artists, albums,
      playback: playbackValues.reduce((sum, value) => sum + (value === null ? 0 : value), 0),
      playbackKnown: playbackValues.filter(value => value !== null).length,
      playbackUnknown: playbackValues.filter(value => value === null).length,
      plays: tracks.reduce((sum, item) => sum + item.count, 0),
      playsUnknown: tracks.reduce((sum, item) => sum + item.unknownCounts, 0)
    };
  }

  function imageSrc(raw) {
    if (typeof raw !== 'string') return '';
    let value = raw.trim();
    const md = value.match(/^\[[^\]]*\]\(((?:https?:\/\/|spotify:image:)[^)]+)\)$/i);
    if (md) value = md[1];
    const spot = value.match(/^spotify:image:([a-z0-9]+)$/i);
    if (spot) return coverCache[spot[1]] || `https://i.scdn.co/image/${spot[1]}`;
    const scdn = value.match(/^https?:\/\/i\.scdn\.co\/image\/([a-z0-9]+)(?:\?.*)?$/i);
    if (scdn && coverCache[scdn[1]]) return coverCache[scdn[1]];
    if (/^https?:\/\//i.test(value)) return value;
    if (/^data:image\/(png|jpeg|webp|gif);base64,/i.test(value)) return value;
    return '';
  }
  function art(raw, extra = '', iconName = 'tracks') {
    const src = imageSrc(raw);
    return `<span class="art ${extra}">${icon(iconName, 20)}${src ? `<img src="${esc(src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''}</span>`;
  }
  function spotifyLink(item) {
    const raw = typeof item.uri === 'string' && item.uri ? item.uri : item.key;
    if (typeof raw !== 'string') return '';
    const uri = raw.match(/^spotify:(track|artist|album|episode|show):([A-Za-z0-9]+)$/);
    if (uri) return `https://open.spotify.com/${uri[1]}/${uri[2]}`;
    if (/^https:\/\/open\.spotify\.com\/(track|artist|album|episode|show)\/[A-Za-z0-9]+(?:\?.*)?$/.test(raw)) return raw;
    return '';
  }

  const byPlays = (a, b) => b.count - a.count || b.ms - a.ms || text(a.name).localeCompare(text(b.name));
  function sortedItems(items, sort) {
    const list = items.slice();
    if (sort === 'time') list.sort((a, b) => (b.knownMs ? b.ms : -1) - (a.knownMs ? a.ms : -1) || byPlays(a, b));
    else if (sort === 'name') list.sort((a, b) => text(a.name || a.key).localeCompare(text(b.name || b.key), locale(), { sensitivity: 'base' }) || byPlays(a, b));
    else if (sort === 'recent') list.sort((a, b) => b.lastDate.localeCompare(a.lastDate) || byPlays(a, b));
    else list.sort(byPlays);
    return list;
  }
  const timeForItem = (item, short = true) => item.knownMs ? dur(item.ms, { seconds: !short }) : tr('unknown');
  const countForItem = item => item.countKnown ? `${num(item.count)}${item.unknownCounts ? '*' : ''}` : tr('unknown');

  const titles = { overview: 'overview', tracks: 'tracks', artists: 'artists', albums: 'albums', history: 'history' };
  const viewKeys = {
    tracks: ['viewTracksTitle', 'viewTracksDesc', 'tracksTitle', 'tracksSection'],
    artists: ['viewArtistsTitle', 'viewArtistsDesc', 'artistsTitle', 'artistsSection'],
    albums: ['viewAlbumsTitle', 'viewAlbumsDesc', 'albumsTitle', 'albumsSection'],
    history: ['viewHistoryTitle', 'viewHistoryDesc', 'historyTitle', 'historySection']
  };
  function viewTitle(view) {
    if (view === 'overview') return tr('pageTitle');
    const key = { tracks: 'viewTracksTitle', artists: 'viewArtistsTitle', albums: 'viewAlbumsTitle', history: 'viewHistoryTitle' }[view];
    return `${tr(key)} — Max’s Soundlog`;
  }
  const defaultSort = view => view === 'history' ? 'newest' : 'plays';
  const viewHash = view => view === 'overview' ? '#/' : `#/${view}`;
  const itemHash = (type, key) => `#/${type === 'tracks' ? 'track' : type === 'artists' ? 'artist' : 'album'}/${encodeURIComponent(key)}`;

  function monthCells(firstKey, lastKey) {
    const start = new Date(`${firstKey.slice(0, 7)}-01T00:00:00Z`);
    const end = new Date(`${lastKey.slice(0, 7)}-01T00:00:00Z`);
    const out = [];
    for (let cursor = start; cursor <= end; cursor = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 1))) {
      const year = cursor.getUTCFullYear(), month = cursor.getUTCMonth();
      const length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
      const lead = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
      out.push({ year, month, length, lead, key: `${year}-${String(month + 1).padStart(2, '0')}` });
    }
    return out;
  }
  function weekdays() {
    // Monday-first short labels in the active language (Jan 1 2024 was a Monday).
    const fmt = new Intl.DateTimeFormat(locale(), { weekday: 'short', timeZone: 'UTC' });
    return Array.from({ length: 7 }, (_, index) => fmt.format(new Date(Date.UTC(2024, 0, 1 + index))).replace(/\.$/, ''));
  }

  function longestStreak(days) {
    let best = { length: 0, start: null, end: null };
    let run = 0, start = null;
    days.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach((day, index, list) => {
      const active = (day.playback ?? 0) > 0;
      const previous = list[index - 1];
      const consecutive = previous && (dateObj(day.date).getTime() - dateObj(previous.date).getTime()) === 86400000;
      if (!active) { run = 0; start = null; return; }
      if (run && consecutive) run++;
      else { run = 1; start = day.date; }
      if (run > best.length) best = { length: run, start, end: day.date };
    });
    return best;
  }
  function highlights(derived) {
    const loudest = derived.days.slice().sort((a, b) => (b.playback ?? -1) - (a.playback ?? -1) || b.plays - a.plays || a.date.localeCompare(b.date))[0] || null;
    const repeat = derived.tracks.slice().sort((a, b) => b.days.length - a.days.length || b.count - a.count)[0] || null;
    const artist = derived.artists.slice().sort(byPlays)[0] || null;
    return { loudest, repeat, artist, streak: longestStreak(derived.days) };
  }

  function warningBanner() {
    if (!state.warnings.length || state.dismissedWarning) return '';
    return `<div class="banner">${icon('info', 16)}<p>${esc(state.warnings.join(' '))}</p><button class="banner-action" type="button" data-action="dismiss-warning">${trh('dismiss')}</button></div>`;
  }
  function scopeBanner() {
    if (!state.scope) return '';
    return `<div class="scope-banner">${icon('calendar', 14)}<span>${trh('scopeShowing', { date: fmtLongDate(state.scope) })}</span><button type="button" data-action="clear-scope">${trh('scopeClear')}</button></div>`;
  }
  function sectionHead(title, sub, link = '') {
    return `<div class="section-head"><div class="section-titles"><h2 class="section-title">${esc(title)}</h2>${sub ? `<p class="section-sub">${esc(sub)}</p>` : ''}</div>${link || ''}</div>`;
  }
  const sectionLink = (href, label) => `<a class="section-link" href="${href}">${esc(label)} ${icon('arrow', 13)}</a>`;

  function collage(derived) {
    const albums = sortedItems(derived.albums, 'plays').slice(0, 4);
    if (!albums.length) return `<div class="collage" aria-hidden="true">${[1, 2, 3, 4].map(() => art('', '', 'albums')).join('')}</div>`;
    return `<div class="collage">${albums.map(album => `<a href="${itemHash('albums', album.key)}" aria-label="${esc(shown(album.name, tr('unknownAlbum')))}">${art(album.imageUrl, '', 'albums')}</a>`).join('')}</div>`;
  }

  function calendarPanel(derived) {
    if (!derived.days.length) return `<section class="panel calendar-panel"><div class="empty-state"><span class="empty-icon">${icon('calendar', 20)}</span><strong>${trh('emptyTitle')}</strong><p>${trh('emptyRange')}</p></div></section>`;
    const first = derived.days[0].date, last = derived.days[derived.days.length - 1].date;
    const byDate = new Map(derived.days.map(day => [day.date, day]));
    const max = Math.max(0, ...derived.days.map(day => day.playback ?? 0));
    const months = monthCells(first, last).map(month => {
      let cells = '';
      for (let i = 0; i < month.lead; i++) cells += '<span class="day-pad" aria-hidden="true"></span>';
      for (let day = 1; day <= month.length; day++) {
        const key = `${month.key}-${String(day).padStart(2, '0')}`;
        const info = byDate.get(key);
        const inRange = key >= first && key <= last;
        if (!inRange) { cells += `<span class="day-cell is-out" aria-hidden="true">${day}</span>`; continue; }
        if (!info) { cells += `<span class="day-cell is-quiet" title="${esc(fmtLongDate(key))}">${day}</span>`; continue; }
        const level = info.playback && max ? 1 + Math.min(3, Math.floor((info.playback / max) * 4)) : 0;
        const playback = info.playback === null ? tr('noPlayback') : dur(info.playback, { seconds: false });
        const label = `${fmtLongDate(key)}: ${playback} · ${countText(info.plays, 'play')}`;
        cells += `<a class="day-cell${key === last ? ' is-latest' : ''}" data-level="${level}" href="#/day/${key}" title="${esc(label)}" aria-label="${esc(label)}">${day}</a>`;
      }
      return `<div class="month"><div class="month-name">${esc(fmtMonth(month.key))}</div><div class="month-grid" aria-label="${esc(fmtMonth(month.key))}">${weekdays().map(day => `<span class="month-weekday" aria-hidden="true">${esc(day)}</span>`).join('')}${cells}</div></div>`;
    }).join('');
    return `<section class="panel calendar-panel"><div class="calendar-head"><div><h3 class="calendar-title">${trh('shapeTitle')}</h3><p class="calendar-sub">${trh(state.range === 'all' && !state.scope ? 'shapeSub' : 'shapeSubRange')}</p></div>${max ? `<div class="legend" aria-hidden="true"><span>${trh('legendLess')}</span><i data-level="0"></i><i data-level="1"></i><i data-level="2"></i><i data-level="3"></i><i data-level="4"></i><span>${trh('legendMore')}</span></div>` : ''}</div><div class="months">${months}</div></section>`;
  }

  function highlightsPanel(derived) {
    const facts = highlights(derived);
    const rows = [];
    if (facts.loudest) {
      const day = facts.loudest;
      rows.push(`<a class="highlight" href="#/day/${day.date}"><span class="highlight-label">${trh('loudestDay')}</span><span class="highlight-value">${day.playback === null ? trh('noPlayback') : esc(dur(day.playback, { seconds: false }))}</span><span class="highlight-meta">${esc(fmtDate(day.date, { weekday: 'long', month: 'short', day: 'numeric' }))} · ${esc(countText(day.plays, 'play'))}</span></a>`);
    }
    const streak = facts.streak;
    rows.push(`<div class="highlight"><span class="highlight-label">${trh('longestStreak')}</span><span class="highlight-value">${streak.length ? trh(streak.length === 1 ? 'streakValueOne' : 'streakValue', { n: num(streak.length) }) : trh('streakNone')}</span><span class="highlight-meta">${streak.length ? esc(fmtSpan(streak.start, streak.end)) : '—'}</span></div>`);
    if (facts.repeat) {
      const item = facts.repeat;
      rows.push(`<a class="highlight" href="${itemHash('tracks', item.key)}"><span class="highlight-label">${trh('onRepeat')}</span><span class="highlight-value">${esc(shown(item.name, item.key))}</span><span class="highlight-meta">${esc(shown(item.artist, tr('unknownArtist')))} · ${trh(item.days.length === 1 ? 'playedDaysOne' : 'playedDays', { n: num(item.days.length) })}</span></a>`);
    }
    if (facts.artist) {
      const item = facts.artist;
      rows.push(`<a class="highlight" href="${itemHash('artists', item.key)}"><span class="highlight-label">${trh('topArtist')}</span><span class="highlight-value">${esc(shown(item.name, item.key))}</span><span class="highlight-meta">${esc(countText(item.count, 'play'))} · ${esc(tr('shareOfPlays', { pct: pct(item.count, derived.plays) }))}</span></a>`);
    }
    return `<section class="panel highlights" aria-label="${trh('highlightsTitle')}">${rows.join('')}</section>`;
  }

  function artistRow(item, index, total) {
    const name = shown(item.name, item.key);
    return `<a class="rank-row" href="${itemHash('artists', item.key)}">
      <span class="rank-num">${String(index + 1).padStart(2, '0')}</span>
      ${art(item.imageUrl, '', 'artists')}
      <span class="rank-main">
        <span class="rank-name" title="${esc(name)}">${esc(name)}</span>
        <span class="rank-meta">${esc(timeForItem(item))} ${trh('trackTime')}</span>
        <span class="share"><i style="width:${Math.max(2, Math.round(item.count / Math.max(1, total) * 100))}%"></i></span>
      </span>
      <span class="rank-value"><span class="rank-plays">${esc(countForItem(item))}</span><span class="rank-time">${trh('playsLabel')}</span></span>
    </a>`;
  }
  function trackRow(item, index, total) {
    const name = shown(item.name, item.key);
    return `<a class="rank-row" href="${itemHash('tracks', item.key)}">
      <span class="rank-num">${String(index + 1).padStart(2, '0')}</span>
      ${art(item.imageUrl, '', 'tracks')}
      <span class="rank-main">
        <span class="rank-name" title="${esc(name)}">${esc(name)}</span>
        <span class="rank-meta">${esc(shown(item.artist, tr('unknownArtist')))}</span>
      </span>
      <span class="rank-value"><span class="rank-plays">${esc(countForItem(item))}</span><span class="rank-time" title="${esc(exactMs(item.ms))}">${esc(timeForItem(item))}</span></span>
    </a>`;
  }
  function albumShelf(derived) {
    const albums = sortedItems(derived.albums, 'plays').slice(0, 6);
    if (!albums.length) return `<div class="empty-state"><span class="empty-icon">${icon('albums', 20)}</span><strong>${trh('emptyTitle')}</strong><p>${trh('emptyRange')}</p></div>`;
    return `<div class="shelf">${albums.map(album => `<a class="shelf-item" href="${itemHash('albums', album.key)}">
      <span class="shelf-art">${art(album.imageUrl, '', 'albums')}<span class="shelf-badge">${esc(countText(album.count, 'play'))}</span></span>
      <span class="shelf-title" title="${esc(shown(album.name, tr('unknownAlbum')))}">${esc(shown(album.name, tr('unknownAlbum')))}</span>
      <span class="shelf-meta">${esc(shown(album.artist, tr('unknownArtist')))}</span>
    </a>`).join('')}</div>`;
  }
  function latestDays(derived) {
    const days = derived.days.slice(-4).reverse();
    if (!days.length) return `<div class="empty-state"><span class="empty-icon">${icon('history', 20)}</span><strong>${trh('emptyTitle')}</strong><p>${trh('emptyRange')}</p></div>`;
    const max = Math.max(1, ...days.map(day => day.playback ?? 0));
    return `<div class="days">${days.map((day, index) => `<a class="day-card${index === 0 ? ' is-latest' : ''}" href="#/day/${day.date}">
      <span class="day-top"><span class="weekday">${esc(fmtDate(day.date, { weekday: 'long' }))}</span>${icon('right', 14)}</span>
      <span class="day-num">${esc(fmtDate(day.date, { month: 'short', day: 'numeric' }))}</span>
      <span class="day-meta">${day.playback === null ? trh('noPlayback') : esc(dur(day.playback, { seconds: false }))} · ${esc(countText(day.plays, 'play'))}</span>
      <span class="day-bar" aria-hidden="true"><i style="width:${day.playback ? Math.max(4, Math.round(day.playback / max * 100)) : 0}%"></i></span>
    </a>`).join('')}</div>`;
  }

  function homeView() {
    const derived = state.derived;
    const topArtists = sortedItems(derived.artists, 'plays').slice(0, 5);
    const topTracks = sortedItems(derived.tracks, 'plays').slice(0, 6);
    const playback = derived.playbackKnown || !derived.days.length ? dur(derived.playback, { seconds: false }) : tr('unknown');
    const plays = derived.tracks.length ? `${num(derived.plays)}${derived.playsUnknown ? '*' : ''}` : '0';
    const meta = `${esc(countText(derived.days.length, 'day'))}<span class="dot" aria-hidden="true"></span>${esc(fmtRange(derived.days))}<span class="dot" aria-hidden="true"></span><a href="#" data-action="explain">${trh('howNumbers')}</a>`;
    return `<section class="hero">
      <div>
        <div class="eyebrow"><span class="spark" aria-hidden="true">✳</span>${trh('eyebrow')}</div>
        <h1>${tr('heroTitle')}</h1>
        <p class="hero-copy">${trh('heroCopy')}</p>
        <div class="hero-meta">${meta}</div>
      </div>
      ${collage(derived)}
    </section>
    <section class="summary" aria-label="${trh('summaryAria')}">
      <div class="summary-grid">
        <div class="summary-stat"><span class="summary-value">${esc(playback)}</span><span class="summary-label">${trh('statTime')}</span><span class="summary-caption">${trh('statTimeCaption', { days: num(derived.days.length) })}</span></div>
        <div class="summary-stat"><span class="summary-value">${esc(plays)}</span><span class="summary-label">${trh('statPlays')}</span><span class="summary-caption">${trh(derived.playsUnknown ? 'partialCounts' : 'statPlaysCaption')}</span></div>
        <div class="summary-stat"><span class="summary-value">${num(derived.tracks.length)}</span><span class="summary-label">${trh('statTracks')}</span><span class="summary-caption">${trh('statTracksCaption')}</span></div>
        <div class="summary-stat"><span class="summary-value">${num(derived.artists.length)}</span><span class="summary-label">${trh('statArtists')}</span><span class="summary-caption">${trh('statArtistsCaption')}</span></div>
      </div>
    </section>
    ${warningBanner()}${scopeBanner()}
    <section class="section">
      ${sectionHead(tr('shapeTitle'), tr(state.range === 'all' && !state.scope ? 'shapeSub' : 'shapeSubRange'))}
      <div class="split">${calendarPanel(derived)}${highlightsPanel(derived)}</div>
    </section>
    <section class="section">
      ${sectionHead(tr('artistsSection'), tr('artistsSectionSub'), sectionLink('#/artists', tr('allArtists')))}
      <div class="split">
        <div class="panel panel-tight">${topArtists.length ? `<div class="rank-list">${topArtists.map((item, index) => artistRow(item, index, derived.plays)).join('')}</div>` : `<p class="section-sub">${trh('emptyRange')}</p>`}</div>
        <div class="panel panel-tight">${topTracks.length ? `<div class="rank-list">${topTracks.map((item, index) => trackRow(item, index, derived.plays)).join('')}</div>` : `<p class="section-sub">${trh('emptyRange')}</p>`}</div>
      </div>
    </section>
    <section class="section">
      ${sectionHead(tr('albumsSection'), tr('albumsSectionSub'), sectionLink('#/albums', tr('allAlbums')))}
      ${albumShelf(derived)}
    </section>
    <section class="section">
      ${sectionHead(tr('latestSection'), tr('latestSectionSub'), sectionLink('#/history', tr('allHistory')))}
      ${latestDays(derived)}
    </section>`;
  }

  function viewHead(view) {
    const derived = state.derived;
    const keys = viewKeys[view];
    const count = view === 'history' ? countText(derived.days.length, 'day') : view === 'tracks' ? tr('countTracks', { n: num(derived.tracks.length) }) : view === 'artists' ? tr('countArtists', { n: num(derived.artists.length) }) : tr('countAlbums', { n: num(derived.albums.length) });
    return `<section class="view-head">
      <div class="eyebrow"><span class="spark" aria-hidden="true">✳</span>${trh('eyebrow')}</div>
      <h1>${trh(keys[0])}</h1>
      <p class="view-desc">${trh(keys[1])} <strong>${esc(count)}.</strong></p>
    </section>`;
  }

  function sortOptions(view) {
    return view === 'history'
      ? [['newest', 'sortNewest'], ['oldest', 'sortOldest'], ['playback', 'sortPlayback'], ['plays', 'sortPlays']]
      : [['plays', 'sortPlays'], ['time', 'sortTime'], ['name', 'sortName'], ['recent', 'sortRecent']];
  }
  function searchKey(view) {
    return { tracks: 'searchTracks', artists: 'searchArtists', albums: 'searchAlbums', history: 'searchHistory' }[view];
  }

  function listView() {
    const view = state.view;
    return `${viewHead(view)}${warningBanner()}${scopeBanner()}
      <div class="view-tools">
        <label class="search">${icon('search', 16)}<span class="sr-only">${trh('search')}</span><input id="search-input" type="search" autocomplete="off" placeholder="${esc(tr(searchKey(view)))}" value="${esc(state.query)}"></label>
        <div class="tool-sort"><span>${trh('sortBy')}</span><div class="control"><select id="sort-select" aria-label="${trh('sortBy')}">${sortOptions(view).map(([value, key]) => `<option value="${value}"${state.sort === value ? ' selected' : ''}>${trh(key)}</option>`).join('')}</select><span class="chevron" aria-hidden="true"></span></div></div>
      </div>
      <div id="list-results">${listResults()}</div>
      <p class="footnote">${view === 'history' ? tr('historyMetric') : tr('itemMetric')}</p>`;
  }

  function dayMatches(day, query) {
    if (!query) return true;
    const parts = [day.date, fmtDate(day.date), fmtLongDate(day.date)];
    for (const section of ['tracks', 'artists', 'albums']) {
      for (const [key, row] of Object.entries(isObj(day.raw[section]) ? day.raw[section] : {})) {
        parts.push(key, row.name || '', row.artist || '', row.album || '');
      }
    }
    return text(parts.join(' ')).toLocaleLowerCase(locale()).includes(query);
  }

  function pagerMarkup(total, page, pages) {
    const start = total ? (page - 1) * 12 + 1 : 0;
    const end = Math.min(page * 12, total);
    return `<div class="pager"><span class="pager-status">${trh('resultsOf', { start: num(start), end: num(end), total: num(total) })}</span><div class="pager-buttons"><button type="button" data-action="prev-page" aria-label="${trh('previousPage')}"${page <= 1 ? ' disabled' : ''}>${icon('left', 15)}</button><span class="pager-page">${esc(tr('pageOf', { page: num(page), pages: num(pages) }))}</span><button type="button" data-action="next-page" aria-label="${trh('nextPage')}"${page >= pages ? ' disabled' : ''}>${icon('right', 15)}</button></div></div>`;
  }

  function emptyState(query) {
    return `<div class="empty-state"><span class="empty-icon">${icon('search', 21)}</span><strong>${trh('emptyTitle')}</strong><p>${trh(query ? 'emptySearch' : 'emptyRange')}</p></div>`;
  }

  function listResults() {
    const derived = state.derived, view = state.view;
    const query = state.query.trim().toLocaleLowerCase(locale());
    if (view === 'history') {
      let days = derived.days.filter(day => dayMatches(day, query));
      if (state.sort === 'oldest') days.sort((a, b) => a.date.localeCompare(b.date));
      else if (state.sort === 'playback') days.sort((a, b) => (b.playback ?? -1) - (a.playback ?? -1) || b.date.localeCompare(a.date));
      else if (state.sort === 'plays') days.sort((a, b) => b.plays - a.plays || b.date.localeCompare(a.date));
      else days.sort((a, b) => b.date.localeCompare(a.date));
      const pages = Math.max(1, Math.ceil(days.length / 12));
      state.page = Math.max(1, Math.min(state.page, pages));
      const slice = days.slice((state.page - 1) * 12, state.page * 12);
      if (!days.length) return emptyState(query);
      const groups = new Map();
      const grouped = state.sort === 'newest' || state.sort === 'oldest';
      const max = Math.max(1, ...derived.days.map(day => day.playback ?? 0));
      for (const day of slice) {
        const key = grouped ? day.date.slice(0, 7) : 'all';
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(day);
      }
      const blocks = Array.from(groups.entries()).map(([key, list]) => {
        const rows = list.map(day => {
          const bar = day.playback ? Math.max(3, Math.round(day.playback / max * 100)) : 0;
          return `<a class="history-row" href="#/day/${day.date}">
            <span class="history-date"><small>${esc(fmtDate(day.date, { weekday: 'long' }))}</small><strong>${esc(fmtDate(day.date, { month: 'short', day: 'numeric' }))}</strong></span>
            <span class="history-bar"><span class="track" aria-hidden="true"><i style="width:${bar}%"></i></span><em>${day.playback === null ? '—' : esc(dur(day.playback, { seconds: false }))}</em></span>
            <span class="history-stats"><strong>${esc(countText(day.plays, 'play'))}</strong>${esc(countText(day.tracks, 'track'))}</span>
            ${icon('right', 15)}
          </a>`;
        }).join('');
        return `<div class="month-block"><div class="month-block-head"><h2>${key === 'all' ? trh('allDaysGroup') : esc(fmtMonth(key))}</h2><span>${esc(countText(list.length, 'day'))}</span></div>${rows}</div>`;
      }).join('');
      return blocks + pagerMarkup(days.length, state.page, pages);
    }

    let items = derived[view];
    if (query) {
      items = items.filter(item => text([item.name, item.artist, item.album, item.key, item.uri].filter(Boolean).join(' ')).toLocaleLowerCase(locale()).includes(query));
    }
    items = sortedItems(items, state.sort);
    const pages = Math.max(1, Math.ceil(items.length / 12));
    state.page = Math.max(1, Math.min(state.page, pages));
    const slice = items.slice((state.page - 1) * 12, state.page * 12);
    if (!items.length) return emptyState(query);
    let body = '';
    if (view === 'tracks') {
      body = `<div class="table-wrap"><table class="music-table"><thead><tr><th class="rank">#</th><th>${trh('tableTrack')}</th><th>${trh('tableAlbum')}</th><th class="numeric">${trh('tablePlays')}</th><th class="numeric">${trh('tableTime')}</th><th></th></tr></thead><tbody>${slice.map((item, index) => {
        const name = shown(item.name, item.key), artist = shown(item.artist, tr('unknownArtist'));
        return `<tr>
          <td class="rank">${String((state.page - 1) * 12 + index + 1).padStart(2, '0')}</td>
          <td><div class="track-cell">${art(item.imageUrl, '', 'tracks')}<span class="track-lines"><span class="track-name"><a href="${itemHash('tracks', item.key)}" title="${esc(name)}">${esc(name)}</a></span><span class="track-sub">${esc(artist)}</span></span></div></td>
          <td class="album-cell" title="${esc(shown(item.album, tr('unknownAlbum')))}">${esc(shown(item.album, tr('unknownAlbum')))}</td>
          <td class="numeric plays">${esc(countForItem(item))}</td>
          <td class="numeric time" title="${esc(exactMs(item.ms))}">${esc(timeForItem(item))}</td>
          <td class="numeric"><a class="row-chevron" href="${itemHash('tracks', item.key)}" aria-label="${esc(tr('detailsFor', { name }))}">${icon('right', 15)}</a></td>
        </tr>`;
      }).join('')}</tbody></table></div>`;
    } else if (view === 'artists') {
      body = `<div class="artist-grid">${slice.map(item => `<a class="artist-card" href="${itemHash('artists', item.key)}">
        ${art(item.imageUrl, '', 'artists')}
        <span class="artist-name" title="${esc(shown(item.name, item.key))}">${esc(shown(item.name, item.key))}</span>
        <span class="artist-meta">${esc(countText(item.occurrences.length, 'day'))}</span>
        <span class="artist-foot"><strong>${esc(countForItem(item))}</strong>${trh('playsLabel')} · ${esc(timeForItem(item))}</span>
      </a>`).join('')}</div>`;
    } else {
      body = `<div class="album-grid">${slice.map(item => `<a class="album-card" href="${itemHash('albums', item.key)}">
        <span class="shelf-art">${art(item.imageUrl, '', 'albums')}</span>
        <span class="album-name" title="${esc(shown(item.name, tr('unknownAlbum')))}">${esc(shown(item.name, tr('unknownAlbum')))}</span>
        <span class="album-artist">${esc(shown(item.artist, tr('unknownArtist')))}</span>
        <span class="album-plays">${esc(countText(item.count, 'play'))}</span>
      </a>`).join('')}</div>`;
    }
    return body + pagerMarkup(items.length, state.page, pages);
  }

  /* ---------- Dialogs ---------- */
  function dialogCard(head, body) {
    return `<div class="dialog-card">
      <button class="dialog-close" type="button" data-action="close-dialog" aria-label="${trh('close')}">${icon('close', 17)}</button>
      <div class="dialog-head">${head}</div>
      <div class="dialog-body">${body}</div>
    </div>`;
  }
  function showDialog(context, html) {
    const dialog = $('detail-dialog');
    if (!dialog.open) { lastFocus = document.activeElement; }
    state.dialog = context;
    dialog.innerHTML = html;
    dialog.setAttribute('aria-labelledby', 'dialog-title');
    if (!dialog.open) {
      dialog.showModal();
      const close = dialog.querySelector('.dialog-close');
      if (close) close.focus({ preventScroll: true });
    }
    dialog.scrollTop = 0;
  }
  function closeDialog() {
    const dialog = $('detail-dialog');
    if (dialog.open) dialog.close();
  }
  function restoreFocus() {
    if (lastFocus && lastFocus.isConnected && lastFocus !== document.body) { lastFocus.focus({ preventScroll: true }); return; }
    // Deep links render before the dialog opens, so the original trigger is gone; use the view heading.
    const heading = document.querySelector('#page-content h1');
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
  }

  function itemDialog(type, key) {
    const item = state.derived[type]?.find(row => row.key === key);
    if (!item) {
      if (state.dialog) closeDialog();
      history.replaceState(null, '', viewHash(state.view));
      return;
    }
    const name = shown(item.name, item.key);
    const category = tr({ tracks: 'itemTrack', artists: 'itemArtist', albums: 'itemAlbum' }[type]);
    const link = spotifyLink(item);
    const totalPlays = state.derived.plays;
    const latest = item.latest;
    const active = new Set(item.days);
    const timeline = state.derived.days.map(day => `<i class="${active.has(day.date) ? 'on' : ''}" title="${esc(fmtDate(day.date))}"></i>`).join('');
    const rows = item.occurrences.slice().reverse().map(({ date, raw }) => `<tr><td>${esc(fmtDate(date))}</td><td class="numeric">${posNumber(raw.count) === null ? trh('unknown') : num(raw.count)}</td><td class="numeric" title="${esc(exactMs(raw.ms))}">${esc(dur(posNumber(raw.ms), { seconds: true }))}</td></tr>`).join('');
    const ownUri = hasOwn(latest, 'uri') ? (latest.uri === null ? 'null' : shown(latest.uri, tr('notProvided'))) : tr('notProvided');
    const image = hasOwn(latest, 'imageUrl') ? (latest.imageUrl === null ? 'null' : shown(latest.imageUrl, tr('notProvided'))) : tr('notProvided');
    const sub = type === 'artists'
      ? esc(countText(item.occurrences.length, 'day'))
      : `${esc(shown(item.artist, tr('unknownArtist')))}${type === 'tracks' ? ` · ${esc(shown(item.album, tr('unknownAlbum')))}` : ''}`;
    const metaRows = [
      [tr('metaKey'), `<code>${esc(item.key)}</code>`],
      [tr('metaUri'), `<code>${esc(ownUri)}</code>`],
      [tr('metaImage'), `<code>${esc(image)}</code>`],
      [tr('metaMs'), `<code>${item.knownMs ? esc(exactMs(item.ms)) : trh('unknown')}</code>`]
    ].map(([label, value]) => `<tr><th>${esc(label)}</th><td>${value}</td></tr>`).join('');
    const raw = Object.fromEntries(item.occurrences.slice().reverse().map(({ date, raw }) => [date, { [item.key]: raw }]));
    const body = `<div class="dialog-stats">
        <div class="dialog-stat"><small>${trh('itemPlays')}</small><strong>${esc(countForItem(item))}</strong></div>
        <div class="dialog-stat"><small>${trh('itemTime')}</small><strong>${esc(timeForItem(item, false))}</strong></div>
        <div class="dialog-stat"><small>${trh('itemDays')}</small><strong>${num(item.occurrences.length)}</strong></div>
        <div class="dialog-stat"><small>${trh('itemShare')}</small><strong>${totalPlays ? esc(pct(item.count, totalPlays)) : '—'}</strong></div>
      </div>
      <section class="dialog-section"><h3>${trh('whenPlayed')}<span>${trh('playedOn', { n: num(item.occurrences.length), total: num(state.derived.days.length) })}</span></h3><div class="timeline" aria-hidden="true">${timeline}</div></section>
      <section class="dialog-section"><h3>${trh('itemDays')}</h3><div class="table-wrap raw-table"><table class="detail-table"><thead><tr><th>${trh('dateLabel')}</th><th class="numeric">${trh('tablePlays')}</th><th class="numeric">${trh('tableTime')}</th></tr></thead><tbody>${rows}</tbody></table></div></section>
      <details class="raw-details"><summary>${trh('originalData')}</summary><table class="detail-table raw-table"><tbody>${metaRows}</tbody></table><pre>${esc(JSON.stringify(raw, null, 2))}</pre></details>
      <div class="dialog-actions">${link ? `<a class="button button-primary" href="${esc(link)}" target="_blank" rel="noopener noreferrer">${trh('openSpotify')} ${icon('external', 14)}</a>` : ''}<button class="button button-ghost" type="button" data-action="close-dialog">${trh('close')}</button></div>`;
    const head = `<div class="dialog-hero">${art(item.imageUrl, 'art-xl', type === 'artists' ? 'artists' : type === 'albums' ? 'albums' : 'tracks')}<div><div class="dialog-kicker">${esc(category)}</div><h2 class="dialog-title" id="dialog-title">${esc(name)}</h2><p class="dialog-sub">${sub}</p></div></div>`;
    showDialog({ kind: 'item', type, key }, dialogCard(head, body));
    document.title = `${name} — Max’s Soundlog`;
  }

  function dayDialog(date) {
    if (!validDate(date) || !isObj(state.data[date])) {
      if (state.dialog) closeDialog();
      history.replaceState(null, '', viewHash(state.view));
      return;
    }
    const day = dayInfo({ date, raw: state.data[date] });
    const tracks = Object.entries(isObj(state.data[date].tracks) ? state.data[date].tracks : {})
      .map(([key, raw]) => ({ key, raw, count: posNumber(raw.count) ?? 0 }))
      .sort((a, b) => b.count - a.count || String(a.raw.name).localeCompare(String(b.raw.name)))
      .slice(0, 8);
    const list = tracks.length ? `<div>${tracks.map(({ key, raw, count }) => `<a class="day-track" href="${itemHash('tracks', key)}">${art(raw.imageUrl, 'art-sm', 'tracks')}<span class="day-track-main"><span class="day-track-name">${esc(shown(raw.name, key))}</span><span class="day-track-sub">${esc(shown(raw.artist, tr('unknownArtist')))}</span></span><span class="day-track-plays">${esc(countText(count, 'play'))}</span></a>`).join('')}</div>` : `<p class="dialog-sub">${trh('noTracksDay')}</p>`;
    const body = `<div class="dialog-stats">
        <div class="dialog-stat"><small>${trh('dayPlayback')}</small><strong>${esc(day.playback === null ? tr('unknown') : dur(day.playback, { seconds: false }))}</strong></div>
        <div class="dialog-stat"><small>${trh('dayPlays')}</small><strong>${esc(day.playsKnown ? `${num(day.plays)}${day.unknownCounts ? '*' : ''}` : tr('unknown'))}</strong></div>
        <div class="dialog-stat"><small>${trh('dayTracks')}</small><strong>${num(day.tracks)}</strong></div>
        <div class="dialog-stat"><small>${trh('dayArtists')}</small><strong>${num(day.artists)}</strong></div>
      </div>
      <section class="dialog-section"><h3>${trh('dayTopTracks')}</h3>${list}</section>
      <details class="raw-details"><summary>${trh('dayRaw')}</summary><pre>${esc(JSON.stringify({ [date]: state.data[date] }, null, 2))}</pre></details>
      <div class="dialog-actions"><button class="button button-primary" type="button" data-action="scope-day" data-date="${esc(date)}">${trh('exploreDay')} ${icon('arrow', 14)}</button><button class="button button-ghost" type="button" data-action="close-dialog">${trh('close')}</button></div>`;
    showDialog({ kind: 'day', date }, dialogCard(`<div class="dialog-kicker">${trh('dayKicker')}</div><h2 class="dialog-title" id="dialog-title">${esc(fmtLongDate(date))}</h2>`, body));
    document.title = `${fmtLongDate(date)} — Max’s Soundlog`;
  }

  function explainDialog() {
    const body = `<div class="explain-copy">${tr('explainHtml')}</div><div class="dialog-actions"><button class="button button-primary" type="button" data-action="close-dialog">${trh('gotIt')}</button></div>`;
    showDialog({ kind: 'explain' }, dialogCard(`<div class="dialog-kicker">${trh('explainKicker')}</div><h2 class="dialog-title" id="dialog-title">${esc(tr('explainTitle'))}</h2>`, body));
  }

  /* ---------- WIP-only: preview gate and story ---------- */
  /* @wip-start */
  function setBackgroundInert(inert) {
    for (const element of document.querySelectorAll('.site-header, #main-content, .site-footer')) element.inert = inert;
  }
  function previewGate() {
    try { if (sessionStorage.getItem(WIP_SESSION_KEY) === '1') return Promise.resolve(true); } catch (_) {}
    return new Promise(resolve => {
      const gate = document.createElement('div');
      gate.className = 'gate';
      gate.setAttribute('role', 'dialog');
      gate.setAttribute('aria-modal', 'true');
      gate.setAttribute('aria-labelledby', 'gate-title');
      gate.innerHTML = `<div class="gate-card">
        <div class="gate-brand"><span class="brand-mark" aria-hidden="true">${icon('spark', 19)}</span><span class="gate-name">soundlog<span>.</span></span></div>
        <div class="gate-kicker">${trh('previewKicker')}</div>
        <h1 class="gate-title" id="gate-title">${trh('previewTitle')}</h1>
        <p class="gate-copy">${trh('previewCopy')}</p>
        <form class="gate-form" novalidate>
          <label class="gate-label" for="gate-password">${trh('previewLabel')}</label>
          <input class="gate-input" id="gate-password" name="password" type="password" inputmode="numeric" autocomplete="current-password" required>
          <button class="gate-button" type="submit">${trh('previewButton')}</button>
          <p class="gate-error" role="status" aria-live="polite"></p>
        </form>
        <p class="gate-foot">${trh('previewHint')}</p>
      </div>`;
      document.body.appendChild(gate);
      document.body.classList.add('gate-open');
      setBackgroundInert(true);
      const form = gate.querySelector('form'), input = gate.querySelector('input'), error = gate.querySelector('.gate-error');
      setTimeout(() => input.focus(), 40);
      form.addEventListener('submit', event => {
        event.preventDefault();
        if (input.value.trim() === WIP_PASSWORD) {
          try { sessionStorage.setItem(WIP_SESSION_KEY, '1'); } catch (_) {}
          gate.remove();
          document.body.classList.remove('gate-open');
          setBackgroundInert(false);
          resolve(true);
          return;
        }
        error.textContent = tr('previewWrong');
        input.value = '';
        input.focus();
      });
    });
  }

  let storyIndex = 0, storyOpen = false, storyBuilt = [];

  function storySlides() {
    const derived = derive(allRecords());
    const facts = highlights(derived);
    if (!derived.days.length) return [];
    const slides = [];
    slides.push({
      kicker: tr('storyKicker'),
      title: tr('storyCoverTitle'),
      copy: tr('storyCoverCopy'),
      numbers: [[dur(derived.playback, { seconds: false }), tr('statTime')], [num(derived.plays), tr('statPlays')], [num(derived.days.length), tr('daysLabel')]],
      art: sortedItems(derived.albums, 'plays')[0]
    });
    const track = facts.repeat;
    if (track) slides.push({
      kicker: tr('storyTrackKicker'),
      title: `<em>${esc(shown(track.name, track.key))}</em>`,
      copy: tr('storyTrackCopy'),
      numbers: [[num(track.count), tr('playsLabel')], [num(track.days.length), tr('daysLabel')]],
      art: track,
      round: false
    });
    const artist = facts.artist;
    if (artist) slides.push({
      kicker: tr('storyArtistKicker'),
      title: `<em>${esc(shown(artist.name, artist.key))}</em>`,
      copy: tr('storyArtistCopy'),
      numbers: [[num(artist.count), tr('playsLabel')], [pct(artist.count, derived.plays), tr('itemShare').toLowerCase()]],
      art: artist,
      round: true
    });
    const album = sortedItems(derived.albums, 'plays')[0];
    if (album) slides.push({
      kicker: tr('storyAlbumKicker'),
      title: `<em>${esc(shown(album.name, tr('unknownAlbum')))}</em>`,
      copy: tr('storyAlbumCopy'),
      numbers: [[num(album.count), tr('playsLabel')], [num(album.occurrences.length), tr('daysLabel')]],
      art: album,
      round: false
    });
    if (facts.loudest) {
      const day = facts.loudest;
      slides.push({
        kicker: tr('storyDayKicker'),
        title: `<em>${esc(fmtDate(day.date, { month: 'long', day: 'numeric' }))}</em>`,
        copy: tr('storyDayCopy'),
        numbers: [[day.playback === null ? tr('unknown') : dur(day.playback, { seconds: false }), tr('dayPlayback')], [num(day.plays), tr('playsLabel')], [facts.streak.length ? tr('streakValue', { n: num(facts.streak.length) }) : '—', tr('longestStreak')]]
      });
    }
    slides.push({
      kicker: tr('storyOutroKicker'),
      title: tr('storyOutroTitle'),
      copy: tr('storyOutroCopy'),
      outro: true
    });
    return slides;
  }

  function buildStory() {
    storyBuilt = storySlides();
    const slides = storyBuilt.map((slide, index) => `<section class="story-slide${slide.art ? ' has-art' : ''}" data-slide="${index}"${index ? ' hidden' : ''}>
      <div>
        <div class="story-kicker">${esc(slide.kicker)}</div>
        <h2 class="story-title">${slide.title}</h2>
        <p class="story-copy">${esc(slide.copy)}</p>
        ${slide.numbers ? `<div class="story-numbers">${slide.numbers.map(([value, label]) => `<div class="story-number"><small>${esc(label)}</small><strong>${esc(value)}</strong></div>`).join('')}</div>` : ''}
        ${slide.outro ? `<div class="dialog-actions"><button class="button button-primary" type="button" data-action="story-close">${trh('storyBack')}</button></div>` : ''}
      </div>
      ${slide.art ? `<div class="story-art${slide.round ? ' round' : ''}">${art(slide.art.imageUrl, '', slide.art.type === 'artists' ? 'artists' : 'albums')}</div>` : ''}
    </section>`).join('');
    const dots = storyBuilt.map((_, index) => `<button class="story-dot" type="button" data-action="story-go" data-index="${index}" aria-label="${esc(tr('storySlideOf', { current: num(index + 1), total: num(storyBuilt.length) }))}"></button>`).join('');
    return `<div class="story-top"><div class="story-brand"><span class="brand-mark" aria-hidden="true">${icon('spark', 18)}</span>soundlog<span>.</span></div><button class="story-close" type="button" data-action="story-close" aria-label="${trh('storyClose')}">${icon('close', 18)}</button></div>
      <div class="story-stage" aria-live="polite">${slides}</div>
      <div class="story-foot"><div class="story-dots">${dots}</div><span class="story-count">${esc(tr('storySlideOf', { current: '1', total: num(storyBuilt.length) }))}</span><div class="story-arrows"><button class="story-arrow" type="button" data-action="story-prev" aria-label="${trh('storyPrev')}">${icon('left', 17)}</button><button class="story-arrow primary" type="button" data-action="story-next" aria-label="${trh('storyNext')}">${icon('right', 17)}</button></div></div>`;
  }

  function refreshStory() {
    const count = storyBuilt.length || 1;
    storyIndex = Math.max(0, Math.min(storyIndex, count - 1));
    document.querySelectorAll('#story .story-slide').forEach((slide, index) => { slide.hidden = index !== storyIndex; });
    document.querySelectorAll('#story .story-dot').forEach((dot, index) => {
      dot.setAttribute('aria-current', index === storyIndex ? 'true' : 'false');
      if (index === storyIndex) dot.setAttribute('aria-label', tr('storySlideOf', { current: num(index + 1), total: num(count) }));
    });
    const counter = document.querySelector('#story .story-count');
    if (counter) counter.textContent = tr('storySlideOf', { current: num(storyIndex + 1), total: num(count) });
    const prev = document.querySelector('#story [data-action="story-prev"]');
    const next = document.querySelector('#story [data-action="story-next"]');
    if (prev) prev.disabled = storyIndex === 0;
    if (next) next.disabled = storyIndex === count - 1;
  }

  function openStory() {
    if (!storySlides().length) { history.replaceState(null, '', viewHash(state.view)); return; }
    closeDialog();
    setBackgroundInert(true);
    let host = $('story');
    if (!host) {
      host = document.createElement('div');
      host.id = 'story';
      host.className = 'story';
      host.setAttribute('role', 'dialog');
      host.setAttribute('aria-modal', 'true');
      host.setAttribute('aria-label', tr('navStory'));
      document.body.appendChild(host);
    }
    if (!host.innerHTML || !storyBuilt.length) host.innerHTML = buildStory();
    host.hidden = false;
    document.body.classList.add('story-open');
    if (!storyOpen) lastFocus = document.activeElement;
    storyOpen = true;
    storyIndex = 0;
    refreshStory();
    renderNav();
    document.title = `${tr('navStory')} — Max’s Soundlog`;
    const close = host.querySelector('.story-close');
    if (close) close.focus({ preventScroll: true });
  }
  function closeStory(updateHash = true) {
    const host = $('story');
    if (!host || !storyOpen) return;
    host.hidden = true;
    document.body.classList.remove('story-open');
    storyOpen = false;
    setBackgroundInert(false);
    renderNav();
    document.title = viewTitle(state.view);
    if (updateHash && location.hash === '#/story') history.replaceState(null, '', viewHash(state.view));
    if (updateHash) {
      const trigger = document.querySelector('.nav-link[href="#/story"]');
      if (trigger) trigger.focus({ preventScroll: true });
      else restoreFocus();
    }
  }
  /* @wip-end */

  /* ---------- Routing & chrome ---------- */
  function parseRoute() {
    const hash = location.hash;
    if (hash && !hash.startsWith('#/')) return null;
    const raw = hash ? hash.slice(2) : '';
    const parts = raw.split('/').filter(Boolean);
    const segment = parts[0] || '';
    const rest = parts.slice(1).join('/');
    if (!segment) return { view: 'overview' };
    if (titles[segment]) return { view: segment };
    if (segment === 'story' && IS_WIP) return { story: true };
    const itemTypes = { track: ['tracks', 'tracks'], artist: ['artists', 'artists'], album: ['albums', 'albums'] };
    if (itemTypes[segment] && rest) {
      let key;
      try { key = decodeURIComponent(rest); } catch (_) { return { view: 'overview', invalid: true }; }
      return { view: itemTypes[segment][0], item: { type: itemTypes[segment][1], key } };
    }
    if (segment === 'day' && validDate(rest)) return { view: 'history', day: rest };
    return { view: 'overview' };
  }

  function renderNav() {
    const items = [['overview', 'navOverview'], ['tracks', 'navTracks'], ['artists', 'navArtists'], ['albums', 'navAlbums'], ['history', 'navHistory']];
    /* @wip-start */
    items.push(['story', 'navStory']);
    /* @wip-end */
    $('main-nav').innerHTML = items.map(([view, key]) => {
      let active = state.view === view;
      /* @wip-start */
      if (storyOpen) active = view === 'story';
      /* @wip-end */
      return `<a class="nav-link" href="${view === 'story' ? '#/story' : viewHash(view)}" title="${esc(tr(key))}"${active ? ' aria-current="page"' : ''}>${icon(view === 'story' ? 'story' : view, 16)}<span>${esc(tr(key))}</span></a>`;
    }).join('');
  }

  function updateChrome() {
    root.lang = state.lang;
    document.title = viewTitle(state.view);
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = tr('description');
    const header = document.querySelector('.site-header');
    if (header) header.setAttribute('data-locale', state.lang);
    const nav = $('main-nav');
    if (nav) nav.setAttribute('aria-label', tr('mainNav'));
    const brand = document.querySelector('.brand');
    if (brand) brand.setAttribute('aria-label', tr('brandHome'));
    const range = $('range-select');
    range.setAttribute('aria-label', tr('rangeLabel'));
    range.setAttribute('title', tr('rangeTitle'));
    for (const [value, key] of [['all', 'allDates'], ['7', 'last7'], ['30', 'last30'], ['month', 'latestMonth']]) {
      const option = range.querySelector(`option[value="${value}"]`);
      if (option) option.textContent = tr(key);
    }
    range.value = state.range;
    const theme = $('theme-select');
    theme.setAttribute('aria-label', tr('themeLabel'));
    for (const [value, key] of [['system', 'themeSystem'], ['light', 'themeLight'], ['dark', 'themeDark']]) {
      const option = theme.querySelector(`option[value="${value}"]`);
      if (option) option.textContent = tr(key);
    }
    const language = $('language-select');
    language.setAttribute('aria-label', tr('languageLabel'));
    language.value = state.lang;
    /* @wip-start */
    const badge = $('preview-badge');
    if (badge) { badge.hidden = false; badge.textContent = tr('previewBadge'); }
    /* @wip-end */
    const skip = document.querySelector('.skip-link');
    if (skip) skip.textContent = tr('skip');
    renderFooter();
  }

  function renderFooter() {
    const records = allRecords();
    const latest = records.length ? records[records.length - 1].date : null;
    $('site-footer').innerHTML = `<div class="footer-inner">
      <div class="footer-brand"><span class="footer-mark" aria-hidden="true">${icon('tracks', 14)}</span><span>${trh('footerNote')}</span></div>
      <div class="footer-links"><button type="button" data-action="explain">${trh('footerNumbers')}</button>${latest ? `<span>${trh('footerData', { date: fmtDate(latest) })}</span>` : ''}</div>
      <p class="footer-note">${trh('footerDisclaimer')}</p>
    </div>`;
  }

  function render() {
    state.derived = derive();
    updateChrome();
    renderNav();
    $('page-content').innerHTML = state.view === 'overview' ? homeView() : listView();
  }

  function renderResults() {
    const host = $('list-results');
    if (host) host.innerHTML = listResults();
  }

  function applyRoute({ fromHash = true } = {}) {
    const route = parseRoute();
    if (!route) return;
    if (route.invalid) history.replaceState(null, '', viewHash(route.view));
    /* @wip-start */
    if (route.story) { openStory(); return; }
    closeStory(false);
    /* @wip-end */
    const changed = state.view !== route.view;
    if (changed) {
      state.view = route.view;
      state.query = '';
      state.page = 1;
      state.sort = defaultSort(route.view);
    }
    render();
    if (route.item) itemDialog(route.item.type, route.item.key);
    else if (route.day) dayDialog(route.day);
    else if (state.dialog) closeDialog();
    if (changed && fromHash) window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function refreshDialog() {
    if (!state.dialog) return;
    if (state.dialog.kind === 'item') itemDialog(state.dialog.type, state.dialog.key);
    else if (state.dialog.kind === 'day') dayDialog(state.dialog.date);
    else if (state.dialog.kind === 'explain') explainDialog();
  }

  function setUpTheme() {
    const select = $('theme-select');
    const valid = ['system', 'light', 'dark'];
    const media = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    let preference = valid.includes(root.dataset.themePreference) ? root.dataset.themePreference : 'system';
    function apply() {
      const resolved = preference === 'system' ? (media && media.matches ? 'dark' : 'light') : preference;
      root.dataset.theme = resolved;
      root.dataset.themePreference = preference;
      root.style.colorScheme = resolved;
      select.value = preference;
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.content = resolved === 'dark' ? '#0e1711' : '#f6f4ec';
    }
    select.addEventListener('change', () => {
      preference = valid.includes(select.value) ? select.value : 'system';
      try { localStorage.setItem('soundlog-theme', preference); } catch (_) {}
      apply();
    });
    if (media && media.addEventListener) media.addEventListener('change', () => { if (preference === 'system') apply(); });
    window.addEventListener('storage', event => {
      if (event.key === 'soundlog-theme') {
        preference = valid.includes(event.newValue) ? event.newValue : 'system';
        apply();
      }
    });
    apply();
  }

  function setUpStatic() {
    setUpTheme();
    $('range-select').addEventListener('change', event => {
      state.range = event.target.value;
      state.scope = null;
      state.page = 1;
      state.dismissedWarning = false;
      render();
    });
    $('language-select').addEventListener('change', event => {
      state.lang = event.target.value === 'de' ? 'de' : 'en';
      try { localStorage.setItem('soundlog-language', state.lang); } catch (_) {}
      render();
      refreshDialog();
    });
    document.addEventListener('input', event => {
      if (event.target.id !== 'search-input') return;
      state.query = event.target.value;
      state.page = 1;
      renderResults();
    });
    document.addEventListener('change', event => {
      if (event.target.id !== 'sort-select') return;
      state.sort = event.target.value;
      state.page = 1;
      renderResults();
    });
    document.addEventListener('click', event => {
      const target = event.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;
      if (action === 'explain') { event.preventDefault(); explainDialog(); }
      else if (action === 'close-dialog') closeDialog();
      else if (action === 'dismiss-warning') { state.dismissedWarning = true; render(); }
      else if (action === 'clear-scope') { state.scope = null; state.page = 1; render(); }
      else if (action === 'prev-page') { state.page = Math.max(1, state.page - 1); renderResults(); }
      else if (action === 'next-page') { state.page += 1; renderResults(); }
      else if (action === 'scope-day') {
        const date = target.dataset.date;
        if (!validDate(date) || !state.data[date]) return;
        state.scope = date;
        state.range = 'all';
        state.view = 'tracks';
        state.query = '';
        state.sort = 'plays';
        state.page = 1;
        closeDialog();
        history.replaceState(null, '', '#/tracks');
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      /* @wip-start */
      else if (action === 'story-close') { closeStory(); }
      else if (action === 'story-next') { storyIndex = Math.min(storyBuilt.length - 1, storyIndex + 1); refreshStory(); }
      else if (action === 'story-prev') { storyIndex = Math.max(0, storyIndex - 1); refreshStory(); }
      else if (action === 'story-go') { storyIndex = Number(target.dataset.index) || 0; refreshStory(); }
      /* @wip-end */
    });
    window.addEventListener('hashchange', () => applyRoute());
    window.addEventListener('popstate', () => applyRoute());
    /* @wip-start */
    document.addEventListener('keydown', event => {
      if (!storyOpen) return;
      if (event.key === 'Escape') { event.preventDefault(); closeStory(); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); storyIndex = Math.min(storyBuilt.length - 1, storyIndex + 1); refreshStory(); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); storyIndex = Math.max(0, storyIndex - 1); refreshStory(); }
    });
    /* @wip-end */
    const dialog = $('detail-dialog');
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.querySelector('.dialog-card')?.getBoundingClientRect();
      if (!rect) { dialog.close(); return; }
      const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (!inside) dialog.close();
    });
    dialog.addEventListener('close', () => {
      state.dialog = null;
      /* @wip-start */
      if (storyOpen) return;
      /* @wip-end */
      document.title = viewTitle(state.view);
      const route = parseRoute();
      if (route && (route.item || route.day)) history.replaceState(null, '', viewHash(route.view));
      restoreFocus();
    });
    document.addEventListener('error', event => {
      if (event.target.tagName !== 'IMG') return;
      const host = event.target.closest('.art');
      if (host) host.classList.add('is-missing');
      else event.target.remove();
    }, true);
    for (const id of ['theme-select', 'language-select', 'range-select']) {
      const select = $(id);
      if (select) select.value = id === 'theme-select' ? (root.dataset.themePreference || 'system') : id === 'language-select' ? state.lang : state.range;
    }
    updateChrome();
  }

  async function publishedData() {
    if (location.protocol === 'file:') return null;
    // Resolve data.json next to the page, whether it is served as a directory or as index.html.
    const base = new URL(location.href);
    base.search = '';
    base.hash = '';
    const lastSegment = base.pathname.slice(base.pathname.lastIndexOf('/') + 1);
    if (lastSegment.includes('.')) base.pathname = base.pathname.slice(0, base.pathname.lastIndexOf('/') + 1);
    else if (!base.pathname.endsWith('/')) base.pathname += '/';
    try {
      const response = await fetch(new URL('data.json', base), { cache: 'no-store' });
      if (!response.ok) return { missing: true };
      try { return { data: await response.json() }; }
      catch (_) { return { invalid: true }; }
    } catch (_) { return null; }
  }

  async function init() {
    /* @wip-start */
    const allowed = await previewGate();
    if (!allowed) return;
    /* @wip-end */
    setUpStatic();
    let warnings;
    try {
      warnings = validate(embeddedData);
    } catch (error) {
      $('page-content').innerHTML = `<div class="empty-state"><span class="empty-icon">${icon('info', 21)}</span><strong>${trh('emptyTitle')}</strong><p>${esc(error.message || tr('emptyArchive'))}</p></div>`;
      return;
    }
    state.data = embeddedData;
    state.warnings = warnings;
    render();
    if (location.hash.startsWith('#/')) applyRoute({ fromHash: false });
    const published = await publishedData();
    if (!published || published.missing) return;
    if (published.invalid) {
      state.warnings = [...warnings, tr('invalidFile')];
      render();
      return;
    }
    try {
      const nextWarnings = validate(published.data);
      state.data = published.data;
      state.warnings = nextWarnings;
      if (state.scope && !state.data[state.scope]) state.scope = null;
      state.page = 1;
      render();
      refreshDialog();
    } catch (_) {
      state.warnings = [...warnings, tr('invalidFile')];
      render();
    }
  }

  init().catch(error => {
    console.error(error);
    try {
      $('page-content').innerHTML = `<div class="empty-state"><span class="empty-icon">${icon('info', 21)}</span><strong>${trh('emptyTitle')}</strong><p>${esc(error.message || tr('emptyArchive'))}</p></div>`;
    } catch (_) {}
  });
})();
