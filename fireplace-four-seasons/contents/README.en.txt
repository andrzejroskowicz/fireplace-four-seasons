Fireplace – Four Seasons
Animated wallpaper for KDE Plasma 6 · 4.4.1

Getting started

Open Desktop and Wallpaper Settings, choose Fireplace – Four Seasons as the wallpaper type and click Apply. On a Polish desktop look for Chatka – cztery pory roku. Settings and barometer text follow the UI language. English is the fallback.

The wallpaper needs hardware-accelerated Qt Quick and Qt Multimedia with VP9 and Opus playback. The interior video loops every 40 seconds. On 16:10 displays the scene extends above the fireplace so both windows stay visible. The 16:9 view keeps its original framing.

For a quiet winter evening with snow and a burning fire, choose Winter and turn off Time of day and Weather. To follow the world outside, choose Automatic, set your coordinates, then turn on Time of day and Weather. The default coordinates are 51.11, 17.04 (Wrocław, Poland). Sound and network weather are off by default.

Season and daylight

Automatic changes the forest at each equinox and solstice, accounting for the hemisphere. Dates are tabulated for 2025–2040 and approximated outside that range. Choose Spring, Summer, Autumn or Winter to keep one season. Seasonal changes preserve the stream and ridgeline.

Time of day uses the date, clock and coordinates to calculate daylight locally. The sun rises behind the mountains in the left window, moves out of view during the day and sets behind the ridge in the right window. Clouds, branches and mountains can hide it. The moon follows its phase, moonrise and moonset. A pale moon can sometimes be seen in daylight. Paths are adapted to the artwork and the apparent horizon. Turning off Time of day keeps the evening light and hides both discs.

Location and privacy

Enter latitude and longitude as decimal degrees separated by a comma. Use a period for the decimal point. Detect coordinates requests a single reading through optional Qt Positioning. If the system cannot provide one, Estimate from IP sends a request to ipwho.is only when you click it. The service sees your IP address. Check the result and click Apply. You can always type your coordinates manually.

When Weather is on, the plugin sends coordinates rounded to two decimal places to Open-Meteo on startup, after location changes, on resume and roughly every 30 minutes. After a network failure it retries with increasing delays from 5 seconds to 5 minutes. It keeps the last successful reading in memory for up to two hours. An OFFLINE label indicates cached readings. On supported versions of Plasma the plugin listens for local unlock and wake events. It also checks for timer interruptions and changes in visibility. The clock and weather still update with Play animations turned off.

Weather and fire

The barometer above the mantel shows air temperature in °C, sea-level pressure in hPa and current conditions. Its needle covers 960–1060 hPa. The numeric value can extend beyond this range. A dash means a reading is unavailable.

With Weather off, the fire burns year-round. With Weather on, it lights below 10°C and grows stronger as temperatures fall. Another log appears at −10°C and the fire reaches full strength at −20°C. At 10°C or above, or with no temperature reading, the hearth goes dark. Firelight and crackling fade together.

Weather controls drifting cloud layers, fog in the valley, wind in the branches, rain on glass, snowfall, frost and occasional lightning. A rainbow may appear briefly after rain clears during daylight. Snowfall and snow on the ground are independent. In winter, zero modelled snow depth reveals bare ground. In other seasons snow builds up gradually to full cover at 6 cm. If no snow depth is available, winter keeps its snow and the other seasons stay clear. Conditions are model estimates and may differ from your street.

Wildlife and sound

Wildlife schedules occasional visits using local solar time. Watch the left window for deer and a fox around dawn. A small bird perches at the right window by day and an owl visits at night. Tracks in snow gradually disappear. The schedule is shared between displays with the same coordinates.

Crackling fire and Ambient sounds have separate volume sliders. Ambient sounds include rain, wind, thunder, spring birds, summer crickets and autumn leaves. An owl calls when it lands if Wildlife and Ambient sounds are both enabled. Turning off Play animations also silences the sounds.

Seasonal surprises

Look for a pumpkin from October 30 to November 1, a Christmas tree on December 24–26 and a basket from Holy Saturday through Easter Monday. Fireworks run from 23:30 on December 31 until 00:30 on January 1 when animations are enabled. These events use the computer's local date and time.

Installation and removal

Extract fireplace-four-seasons-4.4.1.zip and copy the entire fireplace-four-seasons folder into ~/.local/share/plasma/wallpapers/. Create the parent directory if needed. The final path should be ~/.local/share/plasma/wallpapers/fireplace-four-seasons/metadata.json.

If you used 4.4.0 or earlier, install this version as a new wallpaper. The ID changed from pl.local.czteryporyroku to fireplace-four-seasons. Both versions have the same display name and separate settings.

Alternatively, keep the ZIP intact and run this command in the download folder.

kpackagetool6 --type Plasma/Wallpaper --install ./fireplace-four-seasons-4.4.1.zip

For updates to an existing installation with the new ID, use the upgrade command.

kpackagetool6 --type Plasma/Wallpaper --upgrade ./fireplace-four-seasons-4.4.1.zip

Select another wallpaper and switch back to reload the plugin, or sign out and back in. To remove it, switch to another wallpaper first.

kpackagetool6 --type Plasma/Wallpaper --remove fireplace-four-seasons

Credits and data

Weather data from Open-Meteo under CC BY 4.0 is converted to the barometer readings and animated scene.
https://open-meteo.com/en/docs
https://creativecommons.org/licenses/by/4.0/

Solar calculations follow NOAA. Lunar calculations use abbreviated series from Jean Meeus, Astronomical Algorithms. The US Naval Observatory provides astronomical definitions and seasonal dates.
https://gml.noaa.gov/grad/solcalc/solareqns.PDF
https://aa.usno.navy.mil/faq/RST_defs
https://aa.usno.navy.mil/data/Earth_Seasons

The illustrations include AI-generated and AI-edited artwork. Sounds were synthesized for this project. The wallpaper uses local media and Qt Quick shaders.
https://github.com/andrzejroskowicz/fireplace-four-seasons
