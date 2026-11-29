# 🏠 Apple Home Dashboard Strategy

A pixel‑level Apple Home style dashboard for Home Assistant. Instantly turns your Lovelace dashboard into an iOS Home app experience: familiar layout, section structure, color language, typography, card behaviors, navigation and editing flow – all automatic.

![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2024%2E7%2B-03a9f4)
![Category](https://img.shields.io/badge/Type-Dashboard%20Strategy-596677)
![Design](https://img.shields.io/badge/Style-Apple%20Home-lightgrey)

![Home Overview](assets/home_screen.png)


> Fully customizable per dashboard: every change you make (favorites, section order, hidden sections, per‑room layouts, tall/regular card toggles, background, included switches, scene & camera order, etc.) is saved inside that specific dashboard’s Lovelace config. Create multiple Apple Home dashboards (e.g. Family vs Wall Tablet vs Kids) – each keeps its own independent appearance & layout without extra YAML.

## 🚀 Quick Start (2 minutes)
1. Install
   - HACS: Add custom repository (Dashboard), install "Apple Home Dashboard Strategy" (resource added automatically).  OR
   - Manual: Download `apple-home-dashboard.js` to `/config/www/` and add a Lovelace resource: /local/apple-home-dashboard.js (Module).
2. Create a new Dashboard (Settings → Dashboards → +) – give it a path like `apple-home` and switch it to YAML mode (Enable advanced mode in your profile if needed).
3. Open Raw Configuration for that dashboard and paste ONLY:
```yaml
strategy:
  type: custom:apple-home-strategy
views: []
```
4. Save & refresh – the Home (My Home) view, Rooms, Groups, Scenes & Cameras generate automatically. Enter Edit mode to customize.

Using the default Overview instead: You can replace the Overview dashboard the same way (edit its Raw Configuration and set the same `strategy` block). If you want to keep the original Overview layout, create a separate dashboard instead.

---
## ✨ What You Get (Apple Home Parity Highlights)
- Automatic My Home view with smart sections (Favorites, Status, Rooms, Groups, Scenes, Cameras)
- True Apple Home grouping: Lights, Climate, Security, Media, Other (+ Default Room for unassigned entities)
- One room page per Home Assistant Area – created automatically, plus a page for entities without an area
- Group pages (Lights / Climate / Security / Media / Other) just like Apple’s category filters
- Dedicated Scenes section/page (scenes + scripts) & Cameras sesction/page
- Favorites section identical in behavior to Apple Home’s “Favorite Accessories” row
- Tall vs Regular card layouts (thermostats, locks, alarms, cameras default tall – others regular)
- Color & icon language mirroring Apple Home (active vs inactive states, functional group colors)
- Context‑aware naming (removes redundant area names from accessory labels)
- Clean navigation with iOS‑style header & back transitions
- Camera tiles show latest snapshot & open live view (simple and Apple‑like)
- Responsive adaptive grid (mobile, tablet, desktop) following Apple spacing feel
- Readable in light or dark (neutral inactive surface, bright active surfaces)
- RTL & multi‑language aware (mirrors layout & chevrons)


---
## 🧠 Automatic Behavior
You add the strategy – everything else is discovered:
- Discovers all entities in your instance, groups them by Area & Domain
- Generates “Room” pages for every Area (and a Default Room for unassigned entities)
- Separates special domains into Scenes & Cameras sections/pages
- Adapts iconography (garage doors vs blinds, outlets vs generic switches, locks, alarm panels, media states)
- Applies Apple‑style active/inactive styling & tall layout defaults

No manual YAML card definitions required.

---
## 🗂 Supported Domains & Interactions
| Domain | Behavior (Icon Tap) | Card Tap | Notes |
|--------|---------------------|----------|-------|
| light | Toggle | Apple‑style dialog | Brightness pill and color circles (the light's favorite colors in Home Assistant) |
| switch (outlet) | Toggle | Apple‑style dialog | Outlets auto‑included |
| switch (other) | (If enabled) Toggle | Apple‑style dialog | Hidden by default; can enable globally or pick specific ones |
| fan | Toggle | More‑info | Styled with climate group color |
| cover | Open/Close | More‑info | Garage / gate icons auto detected |
| lock | Lock/Unlock | More‑info | Tall by default |
| alarm_control_panel | (Arm/Disarm via more‑info) | More‑info | Tall by default |
| climate | Apple‑style dialog | Apple‑style dialog | Shows current temperature / mode (tall by default) |
| media_player | Play / Pause / Power | Apple‑style dialog | Active style when playing |
| vacuum | Status display | More‑info | Tall card design with localized states (Cleaning, Docked, Returning, Paused, Idle, Error) |
| button / input_button | Trigger | Trigger | Press actions with proper icon styling |
| input_boolean | Toggle | More‑info | Full toggle functionality |
| scene | Activate | Activate | Action pill style |
| script | Run | Run | Same as scenes |
| camera | Open live view | Open live view | Tall snapshot tile |
| binary_sensor (smoke) | Status only | More‑info | Shows "Detected" / "Not Detected" status |
| binary_sensor (gas) | Status only | More‑info | Shows "Detected" / "Not Detected" status with gas icon |
| binary_sensor (flood/moisture) | Status only | More‑info | Shows "Detected" / "Not Detected" status with water alert icon |
| sensor / other binary_sensors | Status only | More‑info | Used in Status/Security summaries |
| Extra Accessories | Custom inclusion | More‑info | Manually include any Home Assistant entity not in standard domains |

**Switch handling:** Regular switches are excluded by default (to avoid clutter from technical / helper switches). Outlets (device_class=outlet) are always shown. You can enable all switches or selectively add specific ones via customization.

---
## 🆕 What's New in v1.14.1

### Now playing row
- The row now uses the same **frosted grey glass** and white text as the calendar, weather and battery cards, so it blends with the other widgets on the home page
- Fixed an empty artwork box when the first player shown has no artwork: it now shows the music or TV icon

---
## 🆕 What's New in v1.14.0

### Now playing on the home page
- When a **speaker or TV** is playing, a thin row appears at the top of the home page, right under the chips: artwork, title, artist with the room and the player, a thin progress bar and previous / play-pause / next. It looks like the speaker cards when they are on
- It opens by itself when something starts playing and closes when everything stops, sliding smoothly so the sections below move gently instead of jumping. A paused player stays for 10 minutes, so you can resume it from there
- It is not one of the sections you reorder: weather, calendar and your arrangement stay where you put them
- With several players at once it shows the one that started last, with **+N** for the others. Speakers grouped together count once, and groups of media players are left out
- Tap the row to open the media dialog (volume, sources, speakers). On narrow phones only play/pause is shown

---
## 🆕 What's New in v1.13.1

### Speakers & TVs counts
- The **TVs** and **Speakers** chips on the Speakers & TVs page now count players the same way the cards show them: playing first, then paused, then on. An idle player (a HomePod or an Apple TV doing nothing) counts as off, so an idle Apple TV no longer shows "1 TV on" while its card says Off
- A group of media players (for example a "All media" group) is no longer counted as one more speaker next to its members
- The chip in the header and the chips on the page use the same rule to tell TVs apart: a soundbar with a list of inputs is a speaker, not a TV
- Fixed wording such as "4 On" in the plural and "All Off" for speakers

---
## 🆕 What's New in v1.13.0

### Lock dialog
- Tapping a **lock** card now opens a dialog in the style of the Home app: a tall vertical toggle where the knob rests at the bottom with a green closed padlock when the lock is locked, and slides to the top with an orange open padlock when it is unlocked. Tap it to lock or unlock. While the lock is moving the knob already shows where it is going and the status says "Locking…" / "Unlocking…"; a jammed lock shows a red padlock
- Locks that need a code get a code field under the toggle. The icon on the card keeps its quick lock / unlock action, and the gear still opens Home Assistant's own dialog

### Translucent dialogs
- The dialogs for lights, switches, media players, thermostats, alarms and locks are now translucent, so the blurred dashboard and wallpaper behind them tint the dialog, like in the Home app. The camera dialog keeps its dark background

---
## 🆕 What's New in v1.12.0

### Alarm dialog
- Tapping an **alarm control panel** card now opens a dialog in the style of the Home app: a tall vertical pill with the modes the panel supports (Home, Away, Night, Vacation, Custom bypass) and **Off** last, with the current one highlighted. Tap another to switch; the chosen mode stays highlighted while the panel is arming
- Panels that need a code get a **code field** under the pill: it is required to disarm and, unless the panel says otherwise, to arm. Without it the field shakes and nothing is sent
- The status line shows the active mode, or the regular status (arming, pending, triggered...)

### Settings gear at the bottom right
- Like in the Home app, the gear that opens Home Assistant's own dialog is now a large button at the **bottom right** in the dialogs for lights, switches, media players, thermostats and the alarm. The camera dialog keeps its "..." menu next to mute

---
## 🆕 What's New in v1.11.4

### Camera dialog
- **The live video now starts.** Home Assistant's stream player asks the elements above it for the connection to Home Assistant, and the camera dialog sat outside of them, so the player drew nothing (a black view or only the snapshot). The dialog now passes those requests on to the camera card, which is inside Home Assistant. Streaming cameras (HLS, WebRTC) show their video, and cameras without a stream play as a moving image

---
## 🆕 What's New in v1.11.3

### Camera dialog
- The dialog now looks at every video the stream player creates, not just the first one: Home Assistant can keep several players and hide the unused ones, which could hide a stream that was actually playing from the status and the mute button
- **Debug panel for cameras that do not start:** open the dashboard with `?ahd_debug=1` at the end of the address (for example `/apple-home/home?ahd_debug=1`) and the camera dialog shows, in green over the video, the players Home Assistant created and the state of each video. Useful to report a problem; it is off by default

---
## 🆕 What's New in v1.11.2

### Camera dialog
- The status under the camera name stayed on "Snapshot" even when the stream was playing. It now says "Live" whenever the video is playing or the camera is streaming as a moving image (MJPEG, which Home Assistant uses when HLS and WebRTC are not available), and the mute button appears with it

---
## 🆕 What's New in v1.11.1

### Camera dialog fixes
- Cameras whose live stream waits for the play button (typical on iPad and with Eufy) stayed black. The dialog now uses Home Assistant's own stream player with its video controls, like the native dialog, so you can press play without leaving it
- While the stream is not playing you see the latest snapshot (refreshed every few seconds) instead of black, and the status says "Live" only when the video is really playing. Mute and Picture in Picture appear as soon as there is a video
- The **Nearby accessories** button is now always shown. If the camera has no room in Home Assistant, or the room has no accessories, the sheet says so. The room is also read straight from the entity registry

---
## 🆕 What's New in v1.11.0

### Camera dialog
- Tapping a **camera** card now opens a dialog in the style of the Home app: a full-screen dark view on phones and a large centered card on iPad and desktop. It shows the camera name and its status ("Live" when the camera has a stream, "Snapshot" otherwise), with the video in the middle. The video is Home Assistant's own live player, so streams (HLS / WebRTC) work as they do in Home Assistant's dialog
- At the top right: a **mute** button (only when the camera is playing a video) and a **"..." menu** with **Picture in Picture** and **Camera settings** (Home Assistant's own dialog, for history and everything else)
- At the bottom left, a button opens **Nearby accessories**: a sheet with the lights, switches, locks, covers, fans, thermostats, media players and alarm panels in the same room as the camera, to control them without leaving the video. The button only appears when the camera is assigned to a room in Home Assistant
- Not included: the recordings timeline, zoom and the clips list of the real app. Home Assistant has no generic way to list recordings (it depends on the camera integration)

### Maintenance
- Code formatted with Prettier and unused imports removed; no change in behavior

---
## 🆕 What's New in v1.10.0

### Scenes
- Tapping a **scene**, **script** or **button** card now runs it right away, like in Apple Home. Before, only the icon ran it and tapping the rest of the card opened Home Assistant's dialog with an "Execute" button. A white ring spins around the icon while it activates
- Scenes are now **highlighted** (white card, orange icon) when every device in the scene is already in the state the scene would set, like in the Home app. A scene with no devices is never highlighted
- The highlight needs the scene's configuration, which Home Assistant only gives to administrators and only for scenes that have an `id` (created from the UI or in `scenes.yaml`). Scenes from other integrations (HomeKit, Hue, Aqara) and non‑admin users keep the plain look

---
## 🆕 What's New in v1.9.1

### Media player: sources and speakers
- The now‑playing dialog has a new button at the right of the controls, like Apple's card. It opens a menu with the player's **sources** (HDMI inputs, or the apps of an Apple TV): tap one to switch
- For players that support grouping (Sonos, HEOS, Music Assistant, Bluesound and similar), the same menu also lists the **other speakers** you can play on, with multi‑select like Apple's output picker: tick a speaker to add it to the group, untick it to remove it
- The button only appears when there is something to choose. HomePods and Apple TVs added through Home Assistant's Apple TV integration have no grouping in Home Assistant, so they get the sources only (Apple TV apps) or no button at all (HomePod)

---
## 🆕 What's New in v1.9.0

### Lights, switches and media players
- Tapping the body of a **light**, **switch** or **media player** card now opens a dialog in the style of the real Apple Home app (same size as the thermostat dialog: a sheet from the bottom on phones, a centered card on iPad and desktop). The icon keeps its quick action (toggle, play/pause) and the gear icon still opens Home Assistant's own dialog for everything else
- **Lights:** a tall brightness pill (drag it or tap where you want the level, tap the icon to switch on/off) and, for lights that support color, a row of color circles. They are the light's *favorite colors* from Home Assistant's own dialog, so they match what you already set there (or Home Assistant's defaults if you never set any). The full color wheel, effects and editing the favorite colors stay in Home Assistant's dialog behind the gear
- **Switches** (and lights that can only be switched on/off): a tall on/off toggle like in Apple Home
- **Media players:** cover art, title and artist, a progress bar you can seek on, previous / play‑pause / next and a volume slider. Each control appears only if the player supports it
- Not included: Apple's "automatic" light circle, the favorite star and the output picker of the now‑playing screen have no Home Assistant equivalent

---
## 🆕 What's New in v1.8.0

### Thermostat
- Tapping a climate card now opens a custom dialog that matches the real Apple Home app: drag the ring to set the temperature, tap the mode pill to cycle Heat/Cool/Auto/Off. The gear icon still opens Home Assistant's own dialog for anything this doesn't cover (fan/swing modes, presets, history). Entities with two setpoints (e.g. Ecobee-style thermostats) aren't supported by the ring yet

### Calendar
- Calendar now behaves like Battery and Energy: a **chip** showing today's event count. Tap it for the full 30-day list, tap again to return home - no more back button
- The Home card is now optional (Home Settings → Show Calendar Section), off by default like Battery and Energy

### Water
- The Water chip is now enabled by default
- Leak/moisture sensors now belong exclusively to Water (they used to also show up under Security), matching real Apple Home

---
## v1.7.0

### People
- New **People chip** next to the other chips: shows how many people are home, or where a single person is. Tap it for a page with one card per person (avatar or initials, at home / away / the zone they are in, and how long ago that changed); tap a card to open the person
- People can be excluded in *Home Settings → Exclude from Dashboard*

### Cards side by side
- Any two adjacent card sections (Weather, Energy, Calendar, Batteries) now sit side by side, two per row, following the order you chose in *Reorder Sections*. If you hide Energy, Calendar can sit next to Weather. A leftover card takes the full width; cards stack on narrow screens

### Calendar
- The Home card now shows up to 5 events from the next **3 days** (it was 7) to keep the section compact. The Calendar page still lists the next 30 days

### Chips order
- Reordering the chips by drag and drop is now saved (the new order used to be lost)

### Translations and layout
- Batteries and Calendar texts are now translated in all languages (German, Spanish, French, Portuguese, Dutch, Russian, Chinese, Hebrew), and long labels no longer overflow the Batteries card

---
## v1.6.0

### Exclude sensors
- Sensors that appear in the status rows and their lists (motion, occupancy, illuminance, doors, windows, temperature, humidity, smoke, gas, moisture, batteries) can now be excluded: search for them in *Home Settings → Exclude from Dashboard*. Handy for virtual sensors or things like `browser_mod` entities
- The status row updates right after saving, no reload needed
- Sensors are only offered under *Exclude from Dashboard*, since they never appear on the Home page

### Chips follow your exclusions
- The chips at the top (Lights, Security, Batteries…) used to ignore the exclusion list. Excluded entities are no longer counted, and the Batteries chip, card and page follow it too

### Entities hidden in Home Assistant
- Entities you hide in Home Assistant are now hidden everywhere, including the chips, the Batteries section, favorites, Energy power sensors and the pickers in Home Settings. Previously the chips and some other places still counted them, so your chip counts may change after updating

### Exclude picker
- Battery sensors are listed even when Home Assistant marks them as diagnostic, and a saved exclusion stays visible (so it can be removed) even if the entity has since been hidden or disabled

---
## v1.5.0

### Batteries
- **Batteries chip** next to Lights, Climate and Security: shows how many batteries are low (or "OK"). Tap it to open a summary of every battery, lowest first; tap it again to return home
- Reads `sensor` entities with `device_class: battery` (percentage) and `binary_sensor` battery entities (on = low)
- **Optional Home card** (Home Settings → *Show Batteries Section*) listing only the lowest batteries, reorderable and hideable like other sections
- Configurable low-battery threshold (10–50%)

### Calendar
- New **Calendar** section on Home: up to 5 events from the next 3 days, color-coded per calendar. Tap it for a page with the next 30 days
- Choose which calendars to show in Home Settings → *Calendars*

### Security chip
- The Security chip now also counts open doors, windows, openings and garage doors, together with the alarm and unlocked locks (for example "2 Open, 1 Unlocked"), and updates live when a sensor changes

### Energy fixes
- Energy totals are now converted to kWh, so meters recorded in Wh (or other energy units) show correct values without workaround sensors
- Current power honors the sensor unit (W, kW, MW), so a kW sensor no longer shows as watts

### Build
- `tsconfig` uses `moduleResolution: bundler` (the old `node` setting is deprecated in TypeScript 6)

---
## Previous Improvements (v1.1.2 & v1.1.1)

### Automatic Dashboard Updates
- Dashboard now automatically adapts to changes without requiring page refresh
  - Entity and device area changes reflect immediately
  - Hidden, disabled, or deleted entities are automatically removed
  - Area registry changes update instantly
  - RTL/language changes trigger automatic re-render

### Enhanced Device Support
- **Robot Vacuum Support**: Full `vacuum` domain support with tall card design and localized state text
- **Gas & Flood Sensors**: Added support for gas sensors and flood/moisture sensors with proper icons and "Detected" / "Not Detected" status
- **Button Entities**: Support for `button` and `input_button` domains with press actions
- **Input Boolean**: Full toggle functionality support
- **Extra Accessories**: Manually include any Home Assistant entity not in standard domains

### UI/UX Enhancements
- **iOS 26 Liquid Glass Design**: Circular buttons with frosted backdrop blur and gradient glow borders
- **Improved Drag & Drop**: Enhanced SortableJS integration with smoother touch support and variable-speed edge scrolling
- **Responsive Breakpoint System**: 5 comprehensive breakpoints for mobile, tablet, and desktop (including single-column mode for small screens)
- **Smart Camera Carousel**: Shows 1.5 cameras on small mobile with intelligent layout for single/dual cameras
- **Accessibility**: `prefers-reduced-motion` support and fluid typography with `clamp()`

### Bug Fixes
- **Temperature Unit Detection**: Fixed temperature showing correct unit (°C/°F) for climate states
- **iOS Safari Background**: Fixed background display issues on iOS Safari with pseudo-element approach
- **Card Interactivity**: Fixed cards becoming unclickable after navigation
- **Drag & Drop**: Fixed section reorder drag and drop after v1.1.0 updates

---

![Room Page](assets/room_page.png)

| View Type | Purpose |
|-----------|---------|
| Home (My Home) | Core overview with sections & quick navigation |
| Group Pages | Lighting, Climate, Security, Media, Other (filtered accessories) |
| Room Pages | One per Area (room‑centric collections) |
| Default Room | Accessories with no assigned Area |
| Scenes | All scenes & scripts (trigger actions) |
| Cameras | All cameras (snapshot tiles) |

---
## ⭐ Favorites
Just like Apple Home:
- Mark any accessory as a Favorite (appears at top of Home view)
- Reorder Favorites in Edit Mode (drag & drop)
- Favorites always use regular (not tall) layout for a compact grid

---
## 🧩 Sections (Home View)
| Section | Content | Notes |
|---------|---------|-------|
| Favorites | Manually chosen favorites | Hidden if empty |
| Status (Chips / Summary) | At‑a‑glance counts (e.g., lights on, locks, climate, motion) | Dynamic text & counts |
| Rooms | First accessories for each room (tap room name to open page) | Auto omits empty rooms |
| Groups | Inline shortcuts to group pages | Mirrors Apple’s filter chips concept |
| Scenes | All scenes & scripts | Also has dedicated page |
| Cameras | Camera snapshots | Opens Cameras page or live view |

You can hide or reorder sections in Edit Mode.

---
## ✏️ Edit Mode & Customization

![Home Settings](assets/home_settings.png)
![Home Settings Modal](assets/home_settings_modal.png)
![Reorder Sections](assets/reorder_sections.png)

Long‑press the header Edit toggle (or press “Edit”) to enter Edit Mode. You can:
- Drag & drop accessories within a Room, Favorites, Scenes, Cameras, or Domain group
- Reorder sections on the Home view
- Hide sections you don’t want to see
- Mark / unmark favorites
- Toggle tall vs regular size (supported entities only: climate, lock, alarm, camera) per context
- Reorder Scenes and Cameras individually
- Per‑room reordering (each Room page keeps its own layout)
- Per‑domain ordering inside Room pages (Lighting, Climate, Security, Media sub‑groups)

All changes are stored with the dashboard and persist automatically.

---
## 🎨 Visual Language
- Active accessories: white surface, dark text, colored circular icon background (group color) – Apple style
- Inactive: translucent dark tile, colored icon, subdued text
- Thermostats: large temperature typography (tall layout) or compact inline (regular)
- Scenes / Scripts: action style (no state line, clean icon)
- Locks, alarm panels, cameras: tall for glanceable status & clarity
- Group colors:
  - Lights / Other (Outlets): Warm Yellow
  - Climate / Fans / Covers: Cool Blue / Mode color accent
  - Security (Locks, Alarm, Cameras, Sensors): Teal
  - Media: Neutral White icon on dark / inverted when active

## 🌅 Backgrounds & Appearance
Personalize the dashboard backdrop while keeping accessories readable. Choose or change background styles (solid, translucent, image-based or preset themes) directly from the Home settings – updates apply instantly across all views.

![Background Settings](assets/home_settings_modal2.png)

Notes:
- Background persists (per dashboard) after reloads
- Designed to maintain Apple-style contrast & legibility
- Works with light/dark system themes

---
## 🌐 Rooms & Naming Cleanup
Accessory names are automatically cleaned to remove redundant room/area names (mirrors Apple’s shorter labels). Example: “Living Room Lamp” in the Living Room page becomes just “Lamp”.

---
## 🔐 Security & Accessory Types
- Garage doors / gates get dedicated icons & grouping under Security
- Outlets distinguished from other switches
- Alarm panels & locks elevated with tall styling
- Motion / contact / occupancy sensors feed status summaries

---
## 📸 Cameras (User View)
- Snapshot tile (tall) – opens live stream on tap
- Graceful fallback icon when camera unavailable
- Shown in Home section and full Cameras page

(Underlying snapshot mechanics intentionally omitted – you just get a native feel.)

---
## 🛠 Installation
### Option 1: HACS (Recommended)
1. Add this repository as a Custom Repository (Category: Dashboard)
2. Install “Apple Home Dashboard Strategy”
3. Restart Home Assistant if prompted
4. Add resource automatically (or manually if needed):
   - URL: /hacsfiles/apple-home-dashboard/apple-home-dashboard.js
   - Type: Module

### Option 2: Manual
1. Download `apple-home-dashboard.js` from the latest release
2. Place in `/config/www/apple-home-dashboard.js`
3. Add a Lovelace resource:
   - Settings → Dashboards → Resources → +
   - URL: /local/apple-home-dashboard.js
   - Type: Module

### Create the Dashboard
Create a new dashboard (e.g. path: `apple-home`) and set strategy:
```yaml
strategy:
  type: custom:apple-home-strategy
views: []
```
Open the new dashboard – it will populate automatically.

---
## ⚙️ Optional Strategy Options
| Option | Default | Description |
|--------|---------|-------------|
| title  | Home Assistant location_name | Custom label for the Home (My Home) view header |

Example:
```yaml
strategy:
  type: custom:apple-home-strategy
  options:
    title: Casa
```

---
## 🧪 Customization Reference (Settings Stored Automatically)
| Feature | Where | Persisted | Notes |
|---------|-------|-----------|-------|
| Favorites | Home view | Yes | Drag reorders, remove to unfavorite |
| Section Order | Home view | Yes | Drag entire section handles (in Edit) |
| Hide Section | Home view | Yes | Toggle visibility in Edit |
| Entity Order (Room) | Room page | Yes | Per room |
| Domain Order (Room) | Room page sub‑groups | Yes | Lights / Climate / Security / Media each track order |
| Tall Card Toggle | Entity (Edit Mode) | Yes | Per context; favorites always regular |
| Scenes Order | Scenes page & section | Yes | Unified order |
| Cameras Order | Cameras page & section | Yes | Unified order |
| Switch / Outlet Inclusion | Global logic | Auto | Outlets always shown; other switches configurable (global setting planned) |
| Background Style | Home view | Yes | (Background presets support – configurable) |
| Hide Header / Sidebar | UI preference | Yes | Optional minimal mode |
| Batteries Section | Home Settings | Yes | Optional Home card; the Batteries chip is always shown when battery entities exist |
| Low Battery Threshold | Home Settings | Yes | 10–50%, default 20% |
| Calendars | Home Settings | Yes | Pick which `calendar.*` entities appear in the Calendar section |
| Excluded Entities | Home Settings | Yes | *Exclude from Dashboard* also accepts status sensors (motion, occupancy, illuminance, doors…) and people; chips, the Batteries section and the People page honor it |

No YAML needed for any of the above.

---
## 🔄 Updating
1. Update via HACS (or replace the single JS file manually)
2. Refresh the dashboard (customizations persist)

---
## 🧭 Tips

- Use Areas in Home Assistant – they drive Room generation & cleaner names
- Name scenes & scripts with friendly labels (appear exactly as given)
- Favor short entity names; area name removal keeps things tidy
- Use Edit Mode after first load to fine‑tune top‑level order & favorites

## 📱 Mobile Experience
Optimized for narrow viewports: adaptive grid, comfortable touch targets, and condensed header.

![Mobile View](assets/mobile_view.png)

---
## ❓ FAQ (Condensed)
| Question | Answer |
|----------|--------|
| Why is a room empty? | The Area has no supported entities or they’re all hidden/disabled. |
| Where are my sensors? | Security/status‑relevant sensors feed summary/status; pure sensors may appear under Security/Other. |
| Can I manually write card YAML? | Not needed; the strategy generates all layout. |
| How do I reset layout? | Remove / rename the dashboard, recreate – or clear saved customizations (future UI reset button). |
| Can I localize labels? | Uses HA language automatically (RTL supported). |

---
## 📄 License
MIT – see `LICENSE`.

---
## 🙌 Support & Reality Check
This project represents weeks of focused effort refining countless tiny Apple Home interface details. A large portion of the implementation was accelerated with AI-assisted ("vibe") coding, then manually reviewed and polished. That means:
- You get a lot of functionality fast
- Edge cases may still surface
- Feedback & issue reports are very welcome

If you find this useful and want to support continued refinement:
- Patreon: https://patreon.com/nitaybz
- Ko-fi: https://ko-fi.com/nitaybz
- PayPal: https://paypal.me/nitaybz

Stars, shares, and kind words help too. Thank you.

---
Made with ❤️ to bring Apple’s Home experience into Home Assistant.
