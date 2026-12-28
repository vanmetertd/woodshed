# Woodshed

An alto saxophone practice app that runs in the browser, made for iPad.

- Daily practice session with a streak and calendar
- Tuner with written and concert pitch, long-tone log and drones
- 494 songs in 16 collections: Christmas and other seasons, jazz, blues, ragtime, Broadway, classical, gospel, folk, Irish, Latin and more
- Search by song, composer, genre, holiday or level
- Progress for every song, from easiest to hardest in each collection
- A band you can switch on and off part by part: alto sax, voice, piano, bass, drums and strings
- Looping, tempo control, a mode that waits for the right note, and note checking
- Scales, tone exercises, metronome, fingering chart and recording
- MusicXML import (`.musicxml`, `.mxl`)

## Use it

Open the GitHub Pages address in Safari and allow the microphone. It needs iPadOS 17.5 or later. Practice history stays in the browser, so save a backup from the Today screen now and then.

## Change it

`index.html` is the whole app. It is built from the files in `src`:

    cd src
    python3 build.py

## Credits and license

Instrument sounds are rendered from the TimGM6mb SoundFont by Tim Brechbill (GPL version 2). This project is shared under the GNU General Public License, version 2. See `LICENSE`.

Most of the lead sheets are converted from [OpenBook](https://github.com/veltzer/openbook) by Mark Veltzer and contributors, under the MIT license (kept in `src/jazz.js`).

The tunes were published in the United States by 1930 or are traditional, so they are in the public domain there. Rules differ in other countries. "Slow Ferry" and "Low Light Blues" are original.

Woodshed is independent and has no connection with Tomplay.
