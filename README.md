# Woodshed

An alto saxophone practice app that runs in the browser, made for iPad.

- Daily practice session with a streak and calendar
- Tuner with written and concert pitch, long-tone log and drones
- 13 songs with a backing band, looping, tempo control, a mode that waits for the right note, and note checking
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

The tunes are in the public domain in the United States, in arrangements made for this app. "Slow Ferry" and "Low Light Blues" are original.

Woodshed is independent and has no connection with Tomplay.
