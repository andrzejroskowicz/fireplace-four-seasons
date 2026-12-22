<img src="docs/logo.png" alt="" width="112" align="right">

# Fireplace – Four Seasons

A KDE Plasma 6 wallpaper with a fire in a stone hearth and two windows looking out over a forest valley. Watch the sun rise on the left, follow the seasons, or keep the fire burning on a snowy evening all year.

![Winter sunset with snow on the trees and the barometer above the fireplace](docs/winter.jpg)

| Spring | Summer | Autumn |
| --- | --- | --- |
| ![Blossoms outside the cabin](docs/spring.jpg) | ![Summer forest and an unlit hearth](docs/summer.jpg) | ![Rain and autumn leaves](docs/autumn.jpg) |

The screenshots use simulated weather. The wallpaper supports 16:9 and 16:10 displays. It includes English and Polish controls and barometer readings.

**[English guide](fireplace-four-seasons/contents/README.en.txt)** · **[Instrukcja po polsku](fireplace-four-seasons/contents/README.txt)**

## Install on Plasma 6

You need Qt Quick with hardware acceleration, Qt Multimedia with VP9 and Opus playback, and `kpackagetool6`. Qt Positioning is optional.

[Download the ready-to-install ZIP for Plasma 6](https://github.com/andrzejroskowicz/fireplace-four-seasons/releases/download/v4.4.1/fireplace-four-seasons-4.4.1.zip).

**Copy one folder** — Extract the ZIP and copy the entire `fireplace-four-seasons` directory into `~/.local/share/plasma/wallpapers/`. Create the parent directory if necessary. In Dolphin, press **Ctrl+H** to show hidden folders. The resulting path should be `~/.local/share/plasma/wallpapers/fireplace-four-seasons/metadata.json`.

**Terminal alternative** — Leave the ZIP intact, open a terminal in the download folder and run

```sh
kpackagetool6 --type Plasma/Wallpaper --install ./fireplace-four-seasons-4.4.1.zip
```

To build from source instead, run these commands at the repository root.

```sh
python3 tools/package.py
kpackagetool6 --type Plasma/Wallpaper --install ./outputs/fireplace-four-seasons-4.4.1.zip
```

**Upgrading from 4.4.0 or earlier** — This version changes the plugin ID from `pl.local.czteryporyroku` to `fireplace-four-seasons`. Install it as a new wallpaper. The old installation and settings remain separate. Both versions have the same display name. For future updates with the new ID, replace `--install` with `--upgrade`.

Right-click the desktop, open **Desktop and Wallpaper Settings** and select **Fireplace – Four Seasons** under **Wallpaper type**. In Polish, look for **Chatka – cztery pory roku**. Click **Apply**. After an upgrade, switch to another wallpaper and back or sign in again.

## Make the cabin yours

- **A snowy evening** — Select Winter and turn off Time of day and Weather. The fire burns in every season with Weather off.
- **Local daylight** — Set your coordinates and enable Time of day. The sun, moon and wildlife follow local time. Their paths are fitted to the windows.
- **Live weather** — Enable Weather for a working barometer, rain on the glass, shifting clouds, snow cover and branches moving in the wind. The fire lights below 10°C, gets an extra log at −10°C and reaches full strength at −20°C.
- **Sound** — Set separate levels for the fire and the forest. You might hear the owl when it lands. Sound is off by default.

## Privacy and credits

The default location is Wrocław, Poland. Weather is off by default. When enabled, it sends coordinates rounded to two decimal places to [Open-Meteo](https://open-meteo.com/) at startup, at intervals of about 30 minutes, on changes and after wake or unlock. Weather data is adapted for the scene under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

You can type a location or request a one-time system location. If the system lookup fails, the optional IP lookup contacts [ipwho.is](https://ipwhois.io/) only when selected. The clock, seasons, astronomy and wildlife schedule work locally.

The project includes AI-assisted artwork and code, synthesized audio and custom Qt Quick shaders. See the [guide](fireplace-four-seasons/contents/README.en.txt) for data sources. The plugin is distributed under the [MIT license](LICENSE).

## Development

Edit the QML and JavaScript under `fireplace-four-seasons/contents/ui`. The compiled Qt shaders ship with the plugin. After changing a fragment shader, rebuild it with Qt Shader Tools from that directory, for example

```sh
qsb --qsbversion 64 --glsl "100 es,120,150" -o woods.frag.qsb woods.frag
```

The solar test uses Node.js. The remaining tests need PySide6 with Qt Multimedia. The weather test uses a loopback server and can also exercise the KDE D-Bus module if you omit `NO_KDE=1` and have `dbus-daemon` installed.

```sh
node tests/sun.cjs
QT_QPA_PLATFORM=offscreen LANGUAGE=en_US EXPECT_LANGUAGE=en python3 tests/languages.py
QT_QPA_PLATFORM=offscreen LANGUAGE=pl_PL EXPECT_LANGUAGE=pl python3 tests/languages.py
NO_KDE=1 python3 tests/weather_resume.py
```

## Uninstall

Select another wallpaper first, then run

```sh
kpackagetool6 --type Plasma/Wallpaper --remove fireplace-four-seasons
```
