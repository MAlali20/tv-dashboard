/* =====================================================================
   TV DASHBOARD - SETTINGS
   This is the ONLY file you normally need to change.
   Edit it with Notepad, save, then reload the page on the TV.
   Rules: keep the quotes "..." and the commas exactly as they are.
   ===================================================================== */

var CONFIG = {

  /* ---------- LOCATION (CHANGE THIS!) -----------------------------------
     Find your city's coordinates: open Google Maps, right-click your city,
     the first line shows e.g. "52.37, 4.90" = latitude, longitude.
     The values below are Amsterdam, just as an example.                  */
  cityName:  "[CITY], Nederland",
  latitude:  52.37,
  longitude: 4.90,

  /* ---------- PRAYER TIME CALCULATION -----------------------------------
     method: "MuslimWorldLeague" (default), "Egyptian", "Karachi",
             "UmmAlQura", "Dubai", "MoonsightingCommittee", "NorthAmerica",
             "Kuwait", "Qatar", "Singapore", "Turkey", "Tehran"
     madhab (for Asr): "Shafi" (default, earlier Asr) or "Hanafi" (later Asr)
     highLatitudeRule: important in the Netherlands in summer, when it
             never gets fully dark. "MiddleOfTheNight" (default),
             "SeventhOfTheNight" or "TwilightAngle".                        */
  method: "MuslimWorldLeague",
  madhab: "Shafi",
  highLatitudeRule: "MiddleOfTheNight",

  /* Shift each time by + or - minutes, to match your local mosque.
     Example: isha: -10 makes Isha 10 minutes earlier.                     */
  offsets: {
    fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0
  },

  /* Names shown on screen. */
  prayerNames: {
    fajr: "Fajr", sunrise: "Shuruq", dhuhr: "Dhuhr",
    asr: "Asr", maghrib: "Maghrib", isha: "Isha"
  },

  /* Countdown text: "Asr over 1:24". Change to "in" if you prefer. */
  nextWord: "over",

  /* ---------- HIJRI DATE -------------------------------------------------
     The Hijri date is calculated (tabular calendar). It can be 1 day off
     from the moon-sighting date. Correct it here: -1, 0 or 1.             */
  hijriOffsetDays: 0,

  /* ---------- BACKGROUND PHOTOS -----------------------------------------
     Put .jpg files in the "photos" folder and list their names here.
     photoSeconds = how long each photo stays (30 = 30 seconds).           */
  photos: [
    "01.jpg", "02.jpg", "03.jpg", "04.jpg", "05.jpg",
    "06.jpg", "07.jpg", "08.jpg", "09.jpg", "10.jpg"
  ],
  photoSeconds: 30,

  /* How dark the layer over the photos is: 0 = none, 1 = black.
     0.5 - 0.65 keeps the text easy to read.                               */
  darkness: 0.55,

  /* ---------- BREAK ALARMS ----------------------------------------------
     Add, remove or change lines. Time is 24-hour "HH:MM".
     Copy a line to add one; keep the comma between lines.                 */
  alarms: [
    { time: "10:30", message: "Pauze! Tijd voor thee." },
    { time: "12:30", message: "Lunchpauze" },
    { time: "15:00", message: "Pauze! Even rekken en strekken." }
  ],
  alarmShowSeconds: 60,   /* how long the big message stays on screen */
  alarmSound: true,       /* true = play a short chime, false = silent */

  /* ---------- PRAYER TIME NOTICE ----------------------------------------
     A gentle message when a prayer time starts (not for Shuruq).          */
  prayerNotice: true,
  prayerNoticeSound: false,
  prayerNoticeSeconds: 120,
  prayerNoticeText: "Het is tijd voor",

  /* ---------- OTHER ------------------------------------------------------
     The page reloads itself once a day at this time to stay fresh
     (old TV browsers slowly use more memory). "" = never.                 */
  dailyReloadAt: "03:30"
};
