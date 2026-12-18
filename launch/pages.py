#!/usr/bin/env python3
"""Writes the landing page in English (/) and Spanish (/es/). Run: python3 launch/pages.py
The pictures are real screenshots of the studio (launch/studio-shots.mjs, then launch/studio-images.sh); the share images come from launch/share-images.mjs.
Keep both languages in step: every key in T['en'] has its Spanish twin in T['es']."""
import os, json
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SITE = 'https://neusicwave.com'
STUDIO = 'https://studio.neusicwave.com/'
TERMS, PRIVACY = STUDIO + 'terms', STUDIO + 'privacy'
# The desktop apps: the newest release's file, so the links stay the same with every update. Studio buyers only: the page takes their key
DOWNLOAD = 'https://studio.neusicwave.com/download/windows'
DOWNLOAD_LINUX = 'https://studio.neusicwave.com/download/linux'
# (name, width, height) of each screenshot at its largest size; the page asks for the 1200 or 2000 wide WebP, a JPEG for old browsers
CLIPS = {'rack': (1600, 580), 'playlist': (1280, 800), 'roll': (1280, 800), 'mixer': (1280, 800), 'dj': (1280, 800), 'grab': (1280, 800), 'styles': (1280, 800), 'mouse': (1280, 800), 'flp': (1280, 800)}  # moving clips of the real studio (neusic-promo/ad-features/build.py web)
SHOTS = {'hero': (2000, 1250), 'rack': (2000, 726), 'playlist': (2000, 1250), 'browser': (2000, 1250), 'roll': (2000, 1250), 'mixer': (2000, 1250), 'dj': (2000, 1250), 'phone': (780, 1688)}
PRICES = ('0', '15', '50')  # USD for Free, Week Pass, Studio (the $5 Session Pass is no longer sold, Anderson 2026-12-17): the same as the plans below and in the studio (checked at the end)
T = {
 'en': dict(path='index.html', url=SITE + '/', other=('/es/', 'Español', 'es'), locale='en_US', share='/social/home-en-v10.jpg',
  title='NeusicWave Studio: a music studio in your browser | NeusicWave',
  desc='Make beats in your browser with NeusicWave Studio: channel rack, playlist, piano roll, sampler, mixer and DJ view on any phone or computer. Free to make music.',
  og_t='NeusicWave Studio: make beats in your browser', og_d='A whole music studio in a browser tab: channel rack, playlist, piano roll, sampler, mixer and a DJ view. Nothing to install. Free to make music.',
  og_alt='NeusicWave Studio, a music studio in your browser: the channel rack and playlist, with the words Make beats in your browser',
  skip='Skip to content', nav=('Features', 'Everything', "What's new", 'Pricing', 'FAQ'), open='Open NeusicWave Studio', see='See the prices',
  h1=('Make beats in', 'your browser.'),
  lead='NeusicWave Studio is a whole music studio that opens in a tab: channel rack, playlist, piano roll, sampler, mixer and a DJ view. Nothing to install, and making music is free.',
  facts=('Free to make music', '$15 a week of saving and export', '$50 once: keep it, plus the desktop app'),
  dl='Windows app', dl_l='Linux app', dl_fine=f'The NeusicWave Studio desktop app for Windows and Linux comes with Studio (paid once), with your own VST3 plugins. After you pay, the downloads are on the page with your key. Already have Studio? Download it with your key: <a href="{DOWNLOAD}">Windows</a> or <a href="{DOWNLOAD_LINUX}">Linux</a>. Mac is coming.',
  all_h='Everything in it', all_p='What NeusicWave Studio has today.',
  all=[('Make beats', 'A channel rack with steps, swing and a level and pan for every sound; one playlist with pattern blocks, as in FL Studio; a piano roll with scales, chords, arpeggios, strum and humanize; a whole beat in one click in 18 styles.'),
       ('Sounds', 'Contour, a synth with 29 presets; recorded pianos, basses, guitar, strings, brass and vibraphone; 11 drum kits; your own samples and SoundFonts; a sampler and a slicer; eight 808s that slide into the next note; free sounds to find online that you can use in beats you sell.'),
       ('Record and edit audio', 'Record your voice or an instrument; import WAV, MP3, FLAC, OGG and M4A; add stems from any program, a folder or a .zip at a time; stretch audio to the song’s tempo; split and trim; clean a voice of rumble, noise and harsh S sounds.'),
       ('Grab the notes', 'Every note in any audio clip or file shows as a glowing map over the piano keys: play them, put them on a new track, or save a MIDI file.'),
       ('Works like FL Studio', 'Right-click deletes clips and notes, Shift-drag copies, Ctrl+B duplicates and Alt moves off the grid. Open .flp projects from FL Studio, Ableton Live sets, DAWproject files (Bitwig, Studio One, Cubase) and Reaper projects.'),
       ('Mix', 'Faders, pan, mute, solo and meters; EQ, compressor, drive (soft, tape, tube, hard clip), gate, de-esser, chorus, flanger, phaser, lo-fi, stereo width, reverb, echo (with tape) and filter; effect buses and sends; automation; a limiter and a loudness target.'),
       ('Arrange', 'Markers, loops, pattern and song mode, coloured highlights, tempo and time signature changes.'),
       ('Export and share', 'WAV, MP3, FLAC, OGG and AIFF at 16 or 24-bit, stems, MIDI files in and out, and a vertical video for TikTok and Reels. Save files and automatic backups.'),
       ('Learn', 'A coach with 11 hands-on lessons, a tour, a demo song that shows itself and a manual, in English and Spanish. One menu where you type what you want.'),
       ('AI assistant', 'Ask it to mix your song or build a beat, then apply its answer. It works with the chat app you already use (Claude, ChatGPT or Gemini) or your own Claude subscription.'),
       ('DJ', 'Two or four decks with sync, key lock, hot cues, loops, EQ and filter; tempo and key worked out for every track; Make my set and AutoMIX; headphone cue, MIDI controller learn, a soundboard, and recorded sets.'),
       ('Video DJ', 'Mix two music videos with the sound: the picture blends and cuts with the crossfader, on full screen, a second screen or a projector, with your camera too.'),
       ('Desktop app for Windows and Linux', 'The whole studio as an app, with your own VST3 instruments and effects, their own windows and automation, and your plugins in every export.'),
       ('Phone and tablet', 'The same studio laid out for a thumb, in the browser you already have.')],
  next_h="What's coming", next_p='In the order we are building it. Studio gets all of it.',
  next=[('Automate any knob', 'Right-click a knob or fader and draw its automation, as in FL Studio.'),
        ('Piano roll tools', 'Ghost notes from the other channels, box select with Ctrl and drag, and a double-click to open a note’s settings.'),
        ('Split a song', 'Split any song into vocals, drums, bass and the rest.'),
        ('Effect slots on every track', 'A row of insert slots on every mixer strip, to stack your effects in the order you want.'),
        ('Mac app', 'The desktop app, with your own plugins, on Mac.'),
        ('More instruments and effects', 'A second synth, a multiband compressor and an auto-pan.'),
        ('Vocal tools', 'Recording several takes and keeping the best parts, and pitch correction.'),
        ('Later', 'Several arrangements in one project, LFOs, sharing a project and cloud save.')],
  hero_alt='NeusicWave Studio in a browser: the demo song playing in the playlist, its bass, keys, guitar and drum clips lit on their tracks',
  in_h="See what's inside", in_p='Everything a beat needs, in one tab. F6, F7 and F8 open the rack, the piano roll and the sounds; Shift 2 and Shift 3 open the mixer and the DJ view.',
  tour=[('rack', 'Channel rack', 'Patterns of drums, bass and keys on step rows. Paint steps, set swing and a length of up to 8 bars, mute or solo a row, and give every sound its own level and pan.',
         'The channel rack: rows for kick, deep kick, snare, clap, hats and crash, with lit steps in a four-bar pattern'),
        ('playlist', 'Playlist', 'Lay out the song. Pattern lanes on top, tracks below, markers for intro, verse, chorus and bridge, and coloured highlights for notes to yourself.',
         'The playlist of the demo beat: shaker and conga patterns on the pattern lanes and a glowing track for each drum, under intro, verse, build and chorus markers'),
        ('browser', 'Sound browser and sampler', 'Press F8 for every sound with its waveform. Click to hear it, drag it onto the rack or the playlist. The sampler trims, fades, reverses and pitches it, and the slicer cuts a loop into rack rows.',
         'The sound browser with waveforms beside the sampler window, where a percussion loop is cut into eight slices'),
        ('roll', 'Piano roll', 'Draw notes, drag them, set their velocity, snap them to the grid and follow a scale. Contour, the built-in synth under it, has 29 presets.',
         'The piano roll editing the demo bass line, with velocity bars below and the track’s sound panel at the bottom'),
        ('mixer', 'Mixer', 'A strip for every track with level, pan, mute and solo, sends to an effects bus, and EQ, compressor, drive, gate, de-esser, chorus, phaser, lo-fi, stereo width, reverb and echo to add.',
         'The mixer with a strip for every drum and instrument, the effect buses and the master, meters moving while the demo beat plays'),
        ('dj', 'DJ view', 'Two decks, or four, with tempo, key and beat grid worked out for every track, a crossfader, headphone cue, hot cues, loops, sync and a soundboard to cut in. Studio adds recorded sets, AutoMIX and MIDI controller mapping.',
         'The DJ view: deck A playing an 88 BPM practice track in A minor, deck B loaded at 92 BPM, the mixer between them and the soundboard below'),
        ('grab', 'Grab the notes', 'Open any sound and every note in it lights up over the piano keys. Play them, put them on a new track with your own instrument, or save a MIDI file.',
         'Grab the notes: a trap loop turned into glowing notes over a piano keyboard, ready to put on a track'),
        ('styles', 'Start from a style', 'Reggaeton, trap, drill, boom bap, lo-fi, afrobeats, dancehall, house and jazz: a whole song of patterns at the right tempo, ready to change.',
         'A reggaeton style just made: intro, verse, hook and break patterns on a row for each sound, playing'),
        ('mouse', 'The FL Studio mouse', 'Right-click deletes a clip or a note, and dragging on deletes every one you cross. Shift-drag copies, Ctrl+B duplicates, and holding Alt moves off the grid.',
         'The playlist: a right-click drag deleting a row of clips, then Ctrl+B duplicating'),
        ('flp', 'Open FL Studio projects', 'Open an .flp file from FL Studio, an Ableton Live set, a DAWproject file from Bitwig, Studio One or Cubase, or a Reaper project: each channel on its own row, with its notes where they were.',
         'An FL Studio project opened in NeusicWave Studio, each channel on its own coloured row'),
        ('phone', 'On a phone', 'The same studio laid out for a thumb: rack, editor and sounds in tabs under the music, and a top bar you can rearrange or fold to one row.',
         'NeusicWave Studio on a phone: the transport and tempo on top, pattern clips in the playlist and the channel rack below')],
  dj_not='Not in the DJ view yet: scratching with a hardware jog wheel.',
  try_h='Tap a beat right here', try_p='Eight steps, four drums. Tap the pads and press play. This little board is a taste; the studio is the rest.',
  nogl='The pad board needs WebGL, which this browser has turned off.', rows=('Kick', 'Snare', 'Hat', 'Rim'), step='Step', vol='Volume', apps='Desktop app:', play='Play', stop='Stop', clear='Clear', tap='Tap the record: play a beat', world_l='Fly through the studio', world=(('Your song is the road', 'Every sound has its own row, every section a block. Scroll to fly down the playlist.'), ('The channel rack', 'The steps of the beat, sixteen to a bar, as you paint them.'), ('The piano roll', 'Keys, bass and the hook: every note you write.'), ('The mixer', 'A fader for every track, with live meters.'), ('All of it, in one tab.', 'Free to make music. Nothing to install.')),
  new_h="What's new", new_p='The latest, updated December 17, 2026:',
  # The same list as the studio's main menu > What's new (neusicwave-daw, src/ui/whatsNew.ts): change both together.
  news=[('New Demo song: chill hip-hop', 'The Demo song is now a chill hip-hop beat: a lo-fi jazz kit, upright piano and bass, and a clean guitar melody. Its tour shows how every part is made.'),
        ('Week Pass', 'Save, reopen and export for 7 days for $15. Studio is $50, paid once.'),
        ('Demo beat laid out like FL Studio', 'The Demo beat now opens as patterns, one per section, with a playlist row for every sound, just like Make a beat. Pick any pattern to see its steps in the channel rack.'),
        ('FL Studio mouse and keys', 'Right-click deletes clips and notes (keep dragging to delete several), Shift-drag copies, Ctrl+B duplicates, hold Alt to move off the grid, and Ctrl+C / Ctrl+V copies steps from one row of the channel rack to another.'),
        ('Grab the notes', 'From an audio clip\'s menu, or an audio file from the main menu: every note in the sound shows as a glowing map over the piano keys. Play them, put them on a new track, or save a MIDI file.'),
        ('Open FL Studio projects', 'Open .flp files from FL Studio, Ableton Live sets, DAWproject files (Bitwig, Studio One, Cubase) and Reaper projects: each channel on its own track, with its notes where they were.'),
        ('De-esser, Gate, Lo-fi, Stereo width, Drive types', 'Four new effects: a De-esser for harsh "s" sounds, a Gate, Lo-fi (bit crush, vinyl hiss and crackle) and Stereo width with mono bass. Drive now has Soft, Tape, Tube and Hard clip. Free for everyone.'),
        ('Chorus, Flanger, Phaser and Tape echo', 'Three new effects for any track, bus or the master: Chorus (with a Flanger mode) and Phaser. The Echo has a Tape knob for warm, wobbly repeats. Free for everyone.'),
        ('808 with slides', 'Eight new 808 sounds with punch, click and drive. Overlap two notes and the 808 slides into the next one, the FL Studio way. Trap and drill beats use it.'),
        ('Desktop app for Windows', 'The desktop app now runs on Windows 10 and 11 too, with your own VST3 plugins. It comes with Studio (paid once).'),
        ('Patterns the FL Studio way', 'Styles and beats build one pattern per section, holding every instrument. Pat mode plays a whole hook; the channel rack shows its drums, bass and keys together.'),
        ('Add stems', 'Bring in a folder or a .zip of stems from any program: each file on its own track, lined up from bar 1.'),
        ('Find sounds online', 'Search free sounds you can use in beats you sell, and watch YouTube beside your beat, with your own free keys.'),
        ('FLAC, OGG and AIFF export', 'Three more song formats, and a bit depth to choose: 16 or 24-bit, or 32-bit float for WAV.'),
        ('Desktop app for Linux', 'Your own VST3 plugins in a desktop app. It comes with Studio (paid once).')],
  pr_h='Free to make. Pay to keep.',
  plans=[('Free', '$0', 'always', ['Every instrument, pattern, genre starter and recording tool', 'Keeps one project in this browser', 'No export, except one short video a day']),
         ('Week Pass', '$15', 'for 7 days', ['Save, reopen and export for a week', 'When it ends, your projects stay in your browser, locked, until you get another pass or Studio']),
         ('Studio', '$50', 'once', ['Save and reopen your projects', 'Export any time', 'The desktop app for Windows and Linux, with your own VST3 plugins', 'Every web update, always included', 'Desktop app updates for 1 year after you buy', '<b>Founding price: $29</b> with the code FOUNDER, for the first 50 buyers, until Dec 31'])],
  fine=f'Prices in US dollars. Secure checkout by Stripe. All sales are final: try it free first. If it does not work as described, see the <a href="{TERMS}">Terms of Use</a>.',
  faq_h='Questions',
  faq=[('Is NeusicWave Studio free?', 'Making music is free: every instrument, pattern, genre starter and the recording tools. Saving, reopening and exporting need a Week Pass ($15 for 7 days) or Studio ($50, paid once).'),
       ('Do I need to install anything?', 'No. NeusicWave Studio opens in the browser you already have, on a phone, a tablet or a computer. Studio (paid once) also comes with a desktop app for Windows and Linux that runs your own VST3 plugins.'),
       ('Where are my projects kept?', 'In your browser, on your device. When a Week Pass ends, your projects stay there, locked, until you get another pass or Studio.'),
       ('Can I use my own sounds?', 'Yes. Import WAV, MP3 or FLAC files, drag sounds from the sound browser onto the rack or the playlist, record your voice or an instrument, and load your own SoundFont (.sf2) files.'),
       ('Does it work with MIDI?', 'A MIDI keyboard can play the instruments, and MIDI files come in and go out. In the DJ view, Studio adds MIDI controller mapping.'),
       ('Who owns the music I make?', 'You do. What you make and export is yours.'),
       ('Can I get a refund?', 'Only if it does not work as described. Making music is free, so you can try the studio before you buy (only the desktop app and the AI assistant cannot be tried for free); after that, every sale is final. If something does not work, write within 14 days: we fix it first, and refund it if we cannot. The Terms of Use have the details.')],
  also_h='Also from NeusicWave',
  pk_h='Release Pack', pk_p='For artists who need help developing. You make the music; we build the pieces a release needs around it: cover artwork and a bio and press kit. A person approves everything before it goes out.',
  pk_price='$125 flat', pk_addon='Optional search presence (SEO) add-on, +$62.', pk_btn='See the Release Pack', pk_note='',
  bk_h='Monetize Your Music', bk_p='Stop performing. Start owning. A practical guide for independent artists, by Anderson Paulino.', bk_btn='About the book', bk_amz='On Amazon',
  bk_alt='Cover of the book Monetize Your Music', terms='Terms of Use', privacy='Privacy Policy', made='Made by Anderson Paulino'),
 'es': dict(path='es/index.html', url=SITE + '/es/', other=('/', 'English', 'en'), locale='es_LA', share='/social/home-es-v10.jpg',
  title='NeusicWave Studio: estudio de música en tu navegador | NeusicWave',
  desc='Haz beats en tu navegador con NeusicWave Studio: rack de canales, playlist, piano roll, sampler, mezclador y vista DJ en tu teléfono o computadora. Es gratis.',
  og_t='NeusicWave Studio: haz beats en tu navegador', og_d='Un estudio de música completo en una pestaña: rack de canales, playlist, piano roll, sampler, mezclador y vista DJ. Sin instalar nada. Hacer música es gratis.',
  og_alt='NeusicWave Studio, un estudio de música en tu navegador: el rack de canales y la playlist, con las palabras Haz beats en tu navegador',
  skip='Saltar al contenido', nav=('Funciones', 'Todo', 'Novedades', 'Precios', 'Preguntas'), open='Abrir NeusicWave Studio', see='Ver los precios',
  h1=('Haz beats en', 'tu navegador.'),
  lead='NeusicWave Studio es un estudio de música completo que se abre en una pestaña: rack de canales, playlist, piano roll, sampler, mezclador y vista DJ. Sin instalar nada, y hacer música es gratis.',
  facts=('Hacer música es gratis', '$15 a la semana de guardar y exportar', '$50 una sola vez: quédatelo, con la app de escritorio'),
  dl='App para Windows', dl_l='App para Linux', dl_fine=f'La app de escritorio de NeusicWave Studio para Windows y Linux Viene con Studio (un solo pago), con tus propios plugins VST3. Después de pagar, las descargas están en la página con tu clave. ¿Ya tienes Studio? Descárgala con tu clave: <a href="{DOWNLOAD}">Windows</a> o <a href="{DOWNLOAD_LINUX}">Linux</a>. Mac viene en camino.',
  all_h='Todo lo que trae', all_p='Lo que NeusicWave Studio tiene hoy.',
  all=[('Haz beats', 'Un rack de canales con pasos, swing y nivel y paneo para cada sonido; una sola playlist con bloques de patrones, como en FL Studio; un piano roll con escalas, acordes, arpegios, rasgueo y humanizar; un beat entero con un clic en 18 estilos.'),
       ('Sonidos', 'Contour, un sintetizador con 29 presets; pianos, bajos, guitarra, cuerdas, metales y vibráfono grabados; 11 baterías; tus propios samples y SoundFonts; un sampler y un cortador; ocho 808 que se deslizan a la nota siguiente; sonidos gratis para buscar en línea que puedes usar en beats que vendes.'),
       ('Graba y edita audio', 'Graba tu voz o un instrumento; importa WAV, MP3, FLAC, OGG y M4A; añade stems de cualquier programa, una carpeta o un .zip a la vez; ajusta el audio al tempo de la canción; corta y recorta; limpia una voz de retumbes, ruido y eses ásperas.'),
       ('Atrapa las notas', 'Cada nota de cualquier clip o archivo de audio aparece como un mapa brillante sobre las teclas del piano: tócalas, ponlas en una pista nueva o guarda un archivo MIDI.'),
       ('Funciona como FL Studio', 'El clic derecho borra clips y notas, Mayús y arrastrar copia, Ctrl+B duplica y Alt mueve fuera de la cuadrícula. Abre proyectos .flp de FL Studio, sets de Ableton Live, archivos DAWproject (Bitwig, Studio One, Cubase) y proyectos de Reaper.'),
       ('Mezcla', 'Faders, paneo, silencio, solo y medidores; EQ, compresor, saturación (suave, cinta, válvula, recorte duro), puerta, de-esser, chorus, flanger, phaser, lo-fi, anchura estéreo, reverb, eco (con cinta) y filtro; buses de efectos y envíos; automatización; un limitador y un objetivo de volumen.'),
       ('Arreglo', 'Marcadores, bucles, modo patrón y canción, resaltados de colores, cambios de tempo y de compás.'),
       ('Exporta y comparte', 'WAV, MP3, FLAC, OGG y AIFF a 16 o 24 bits, stems, archivos MIDI de entrada y salida, y un video vertical para TikTok y Reels. Archivos guardados y copias de seguridad automáticas.'),
       ('Aprende', 'Un coach con 11 lecciones prácticas, un recorrido, una canción de demostración que se muestra sola y un manual, en inglés y español. Un menú donde escribes lo que quieres.'),
       ('Asistente de IA', 'Pídele que mezcle tu canción o arme un beat, y aplica su respuesta. Funciona con la app de chat que ya usas (Claude, ChatGPT o Gemini) o con tu propia suscripción de Claude.'),
       ('DJ', 'Dos o cuatro platos con sincronía, bloqueo de tono, hot cues, bucles, EQ y filtro; tempo y tonalidad calculados para cada pista; Arma mi set y AutoMIX; escucha por auriculares, aprendizaje de controladores MIDI, una botonera y sets grabados.'),
       ('Video DJ', 'Mezcla dos videos musicales con el sonido: la imagen se funde y corta con el crossfader, en pantalla completa, una segunda pantalla o un proyector, y también con tu cámara.'),
       ('App de escritorio para Windows y Linux', 'Todo el estudio como app, con tus propios instrumentos y efectos VST3, sus ventanas y su automatización, y tus plugins en cada exportación.'),
       ('Teléfono y tableta', 'El mismo estudio pensado para el pulgar, en el navegador que ya tienes.')],
  next_h='Lo que viene', next_p='En el orden en que lo estamos haciendo. Studio lo recibe todo.',
  next=[('Automatiza cualquier perilla', 'Clic derecho en una perilla o un fader y dibuja su automatización, como en FL Studio.'),
        ('Herramientas del piano roll', 'Notas fantasma de los otros canales, selección de caja con Ctrl y arrastrar, y doble clic para abrir los ajustes de una nota.'),
        ('Separar una canción', 'Separa cualquier canción en voces, batería, bajo y lo demás.'),
        ('Ranuras de efectos en cada pista', 'Una fila de ranuras de inserción en cada tira del mezclador, para apilar tus efectos en el orden que quieras.'),
        ('App para Mac', 'La app de escritorio, con tus propios plugins, en Mac.'),
        ('Más instrumentos y efectos', 'Un segundo sintetizador, un compresor multibanda y un auto-paneo.'),
        ('Herramientas para voces', 'Grabar varias tomas y quedarte con las mejores partes, y corrección de afinación.'),
        ('Más adelante', 'Varios arreglos en un proyecto, LFOs, compartir un proyecto y guardar en la nube.')],
  hero_alt='NeusicWave Studio en un navegador: la canción de demostración sonando en la playlist, con sus clips de bajo, teclados, guitarra y batería encendidos en sus pistas',
  in_h='Mira lo que trae', in_p='Todo lo que pide un beat, en una pestaña. F6, F7 y F8 abren el rack, el piano roll y los sonidos; Shift 2 y Shift 3 abren el mezclador y la vista DJ.',
  tour=[('rack', 'Rack de canales', 'Patrones de batería, bajo y teclados en filas de pasos. Pinta pasos, ajusta el swing y una duración de hasta 8 compases, silencia o deja sola una fila, y dale a cada sonido su propio nivel y paneo.',
         'El rack de canales: filas de bombo, bombo grave, caja, palmada, hi-hats y crash, con pasos encendidos en un patrón de cuatro compases'),
        ('playlist', 'Playlist', 'Arma la canción. Carriles de patrones arriba, pistas abajo, marcadores para intro, verso, coro y puente, y resaltados de colores para tus notas.',
         'La playlist del beat de demostración: patrones de shaker y congas en los carriles de patrones y una pista iluminada por cada tambor, bajo los marcadores de intro, verso, subida y coro'),
        ('browser', 'Explorador de sonidos y sampler', 'Pulsa F8 y ves cada sonido con su forma de onda. Haz clic para oírlo y arrástralo al rack o a la playlist. El sampler lo recorta, le pone fundidos, lo invierte y le cambia el tono, y el cortador parte un loop en filas del rack.',
         'El explorador de sonidos con formas de onda junto a la ventana del sampler, donde un loop de percusión se corta en ocho partes'),
        ('roll', 'Piano roll', 'Dibuja notas, muévelas, ajusta su velocidad, ajústalas a la cuadrícula y sigue una escala. Contour, el sintetizador que trae debajo, tiene 29 presets.',
         'El piano roll editando la línea de bajo de la demo, con las barras de velocidad abajo y el panel de sonido de la pista al pie'),
        ('mixer', 'Mezclador', 'Una tira por pista con nivel, paneo, silencio y solo, envíos a un bus de efectos, y EQ, compresor, saturación, puerta, de-esser, chorus, phaser, lo-fi, anchura estéreo, reverb y eco para añadir.',
         'El mezclador con una tira por cada tambor e instrumento, los buses de efectos y el master, con los medidores moviéndose mientras suena el beat de demostración'),
        ('dj', 'Vista DJ', 'Dos platos, o cuatro, con el tempo, la tonalidad y la cuadrícula de pulsos de cada pista calculados, crossfader, escucha por auriculares, hot cues, bucles, sincronía y una botonera para meter sonidos. Studio añade sets grabados, AutoMIX y mapeo de controladores MIDI.',
         'La vista DJ: el plato A tocando una pista de práctica a 88 BPM en la menor, el plato B cargado a 92 BPM, el mezclador entre ambos y la botonera abajo'),
        ('grab', 'Saca las notas', 'Abre cualquier sonido y cada nota que tiene se enciende sobre las teclas del piano. Tócalas, ponlas en una pista nueva con tu propio instrumento o guarda un archivo MIDI.',
         'Saca las notas: un loop de trap convertido en notas brillantes sobre un teclado de piano, listas para una pista'),
        ('styles', 'Empieza con un estilo', 'Reggaetón, trap, drill, boom bap, lo-fi, afrobeats, dancehall, house y jazz: una canción entera de patrones al tempo justo, lista para cambiar.',
         'Un estilo de reggaetón recién hecho: patrones de intro, verso, coro y break en una fila por sonido, sonando'),
        ('mouse', 'El ratón de FL Studio', 'El clic derecho borra un clip o una nota, y si sigues arrastrando borra todos los que cruzas. Mayús y arrastrar copia, Ctrl+B duplica y con Alt mueves fuera de la cuadrícula.',
         'La playlist: un arrastre con clic derecho borrando una fila de clips, y luego Ctrl+B duplicando'),
        ('flp', 'Abre proyectos de FL Studio', 'Abre un archivo .flp de FL Studio, un set de Ableton Live, un archivo DAWproject de Bitwig, Studio One o Cubase, o un proyecto de Reaper: cada canal en su fila, con sus notas donde estaban.',
         'Un proyecto de FL Studio abierto en NeusicWave Studio, cada canal en su propia fila de color'),
        ('phone', 'En el teléfono', 'El mismo estudio pensado para el pulgar: rack, editor y sonidos en pestañas bajo la música, y una barra superior que puedes reordenar o plegar a una fila.',
         'NeusicWave Studio en un teléfono: transporte y tempo arriba, clips de patrones en la playlist y el rack de canales abajo')],
  dj_not='Todavía no en la vista DJ: scratch con una rueda física.',
  try_h='Toca un beat aquí mismo', try_p='Ocho pasos, cuatro tambores. Toca los pads y dale a reproducir. Este tablero es una probadita; el estudio es todo lo demás.',
  nogl='El tablero necesita WebGL, que este navegador tiene apagado.', rows=('Bombo', 'Caja', 'Hi-hat', 'Aro'), step='Paso', vol='Volumen', apps='App de escritorio:', play='Reproducir', stop='Parar', tap='Toca el disco: suena un beat', world_l='Vuela por el estudio', world=(('Tu canción es la carretera', 'Cada sonido tiene su fila y cada sección un bloque. Desliza para recorrer la playlist.'), ('El channel rack', 'Los pasos del beat, dieciséis por compás, como los pintas.'), ('El piano roll', 'Teclados, bajo y el gancho: cada nota que escribes.'), ('El mezclador', 'Un fader para cada pista, con medidores en vivo.'), ('Todo, en una pestaña.', 'Gratis para hacer música. Nada que instalar.')), clear='Borrar',
  new_h='Novedades', new_p='Lo último, actualizado el 17 de diciembre de 2026:',
  news=[('Nueva canción de demostración de hip-hop', 'La nueva demo combina una batería de jazz lo-fi, un piano vertical, un contrabajo y una melodía de guitarra limpia. El recorrido te muestra cómo se hizo cada parte.'),
        ('Pase semanal', 'Por $15 puedes guardar, volver a abrir y exportar tus proyectos durante 7 días. Studio cuesta $50, en un solo pago.'),
        ('Demo beat organizado como en FL Studio', 'El Demo beat ahora abre como patrones, uno por sección, con una fila del playlist para cada sonido, igual que Make a beat. Elige cualquier patrón para ver sus pasos en el channel rack.'),
        ('Ratón y teclas de FL Studio', 'El clic derecho borra clips y notas (sigue arrastrando para borrar varios), Mayús y arrastrar copia, Ctrl+B duplica, mantén Alt para mover fuera de la cuadrícula, y Ctrl+C / Ctrl+V copia los pasos de una fila del channel rack a otra.'),
        ('Saca las notas', 'Desde el menú de un clip de audio, o con un archivo de audio desde el menú principal: cada nota del sonido aparece como un mapa brillante sobre las teclas del piano. Tócalas, ponlas en una pista nueva o guarda un archivo MIDI.'),
        ('Abre proyectos de FL Studio', 'Abre archivos .flp de FL Studio, sets de Ableton Live, archivos DAWproject (Bitwig, Studio One, Cubase) y proyectos de Reaper: cada canal en su propia pista, con sus notas donde estaban.'),
        ('De-esser, Puerta, Lo-fi, Anchura estéreo, tipos de saturación', 'Cuatro efectos nuevos: un De-esser para las "s" ásperas, una Puerta, Lo-fi (trituración de bits, siseo y chasquidos de vinilo) y Anchura estéreo con graves mono. La Saturación ahora tiene Suave, Cinta, Válvula y Recorte duro. Gratis para todos.'),
        ('Chorus, Flanger, Phaser y eco de cinta', 'Tres efectos nuevos para cualquier pista, bus o el máster: Chorus (con modo Flanger) y Phaser. El Eco tiene una perilla de Cinta para repeticiones cálidas y ondulantes. Gratis para todos.'),
        ('808 con slides', 'Ocho sonidos 808 nuevos con golpe, clic y saturación. Superpón dos notas y el 808 se desliza a la siguiente, como en FL Studio. Los beats de trap y drill lo usan.'),
        ('App de escritorio para Windows', 'La app de escritorio ahora también funciona en Windows 10 y 11, con tus propios plugins VST3. Viene con Studio (un solo pago).'),
        ('Patrones como en FL Studio', 'Los estilos y beats crean un patrón por sección, con todos los instrumentos. El modo Pat toca un coro entero; el channel rack muestra juntos su batería, bajo y teclados.'),
        ('Añadir stems', 'Trae una carpeta o un .zip de stems de cualquier programa: cada archivo en su propia pista, alineados desde el compás 1.'),
        ('Buscar sonidos en internet', 'Busca sonidos gratis que puedes usar en beats que vendas, y mira YouTube junto a tu beat, con tus propias claves gratis.'),
        ('Exporta FLAC, OGG y AIFF', 'Tres formatos más para tus canciones, y la profundidad de bits a elegir: 16 o 24 bits, o 32 bits float para WAV.'),
        ('App de escritorio para Linux', 'Tus propios plugins VST3 en una app de escritorio. Viene con Studio (un solo pago).')],
  pr_h='Hacer es gratis. Guardar se paga.',
  plans=[('Gratis', '$0', 'siempre', ['Todos los instrumentos, patrones, géneros para empezar y la grabación', 'Guarda un proyecto en este navegador', 'Sin exportar, salvo un video corto al día']),
         ('Pase semanal', '$15', 'por 7 días', ['Guarda, reabre y exporta durante una semana', 'Al terminar, tus proyectos quedan en tu navegador, bloqueados, hasta que tengas otro pase o Studio']),
         ('Studio', '$50', 'una sola vez', ['Guarda y reabre tus proyectos', 'Exporta cuando quieras', 'La app de escritorio para Windows y Linux, con tus propios plugins VST3', 'Todas las actualizaciones de la web, siempre incluidas', 'Actualizaciones de la app de escritorio durante 1 año después de comprar', '<b>Precio de fundador: $29</b> con el código FOUNDER, para los primeros 50 compradores, hasta el 31 de diciembre'])],
  fine=f'Precios en dólares de EE. UU. Pago seguro con Stripe. Todas las ventas son finales: pruébalo gratis primero. Si no funciona como se describe, mira los <a href="{TERMS}">Términos de uso</a> (en inglés).',
  faq_h='Preguntas',
  faq=[('¿NeusicWave Studio es gratis?', 'Hacer música es gratis: todos los instrumentos, patrones, géneros para empezar y la grabación. Para guardar, reabrir y exportar necesitas un Pase semanal ($15 por 7 días) o Studio ($50, un solo pago).'),
       ('¿Tengo que instalar algo?', 'No. NeusicWave Studio se abre en el navegador que ya tienes, en un teléfono, una tableta o una computadora. Studio (un solo pago) también trae una app de escritorio para Windows y Linux que usa tus propios plugins VST3.'),
       ('¿Dónde se guardan mis proyectos?', 'En tu navegador, en tu dispositivo. Cuando termina un Pase semanal, tus proyectos se quedan ahí, bloqueados, hasta que tengas otro pase o Studio.'),
       ('¿Puedo usar mis propios sonidos?', 'Sí. Importa archivos WAV, MP3 o FLAC, arrastra sonidos del explorador al rack o a la playlist, graba tu voz o un instrumento, y carga tus propios archivos SoundFont (.sf2).'),
       ('¿Funciona con MIDI?', 'Un teclado MIDI puede tocar los instrumentos, y los archivos MIDI entran y salen. En la vista DJ, Studio añade el mapeo de controladores MIDI.'),
       ('¿De quién es la música que hago?', 'Tuya. Lo que haces y exportas es tuyo.'),
       ('¿Puedo pedir un reembolso?', 'Solo si no funciona como se describe. Hacer música es gratis, así que puedes probar el estudio antes de comprar (solo la app de escritorio y el asistente de IA no se pueden probar gratis); después, toda venta es final. Si algo no funciona, escríbenos dentro de 14 días: primero lo arreglamos, y si no podemos, te devolvemos el dinero. Los Términos de uso tienen los detalles.')],
  also_h='También de NeusicWave',
  pk_h='Release Pack', pk_p='Para artistas que necesitan ayuda para desarrollarse. Tú haces la música; nosotros armamos lo que un lanzamiento necesita a su alrededor: arte de portada y una bio con kit de prensa. Una persona aprueba todo antes de que salga.',
  pk_price='$125 precio único', pk_addon='Opcional: presencia en buscadores (SEO), +$62.', pk_btn='Ver el Release Pack', pk_note=' (en inglés)',
  bk_h='Monetize Your Music', bk_p='Deja de actuar. Empieza a ser dueño. Una guía práctica para artistas independientes, de Anderson Paulino (en inglés).', bk_btn='Sobre el libro', bk_amz='En Amazon',
  bk_alt='Portada del libro Monetize Your Music', terms='Términos de uso', privacy='Política de privacidad', made='Hecho por Anderson Paulino'),
}
# A partner's link (/?ref=code) keeps its code on the links that lead on (the studio, the other language), so the studio can credit them. Nothing is stored on this site.
# Tour clips play only while on screen (and never with reduced motion); the poster shows otherwise
CLIP_JS = """<script>(function(){var v=document.querySelectorAll('video.live');if(!v.length||!('IntersectionObserver' in window))return;var o=new IntersectionObserver(function(es){es.forEach(function(e){var x=e.target;if(e.isIntersecting){x.preload='auto';var p=x.play();p&&p.catch(function(){})}else x.pause()})},{threshold:.35});v.forEach(function(x){o.observe(x)})})()</script>"""
REF_JS = """<script>(function(){var r=new URLSearchParams(location.search).get('ref');if(!/^[A-Za-z0-9_-]{3,24}$/.test(r||''))return;document.querySelectorAll('a[href^="https://studio.neusicwave.com"],a[href="/"],a[href="/es/"]').forEach(function(a){var u=new URL(a.href,location.href);u.searchParams.set('ref',r);a.href=u.href})})()</script>"""
SIZES = {'hero': '(min-width: 1760px) 1696px, calc(100vw - 32px)', 'rack': '(min-width: 1760px) 1696px, calc(100vw - 32px)', 'phone': '(min-width: 900px) 340px, 70vw'}

# The logo's waveform, drawn once for the footer: thin bars, quiet at both ends, coloured cyan to pink like the logo (the same heights every build)
def wave_svg(n=120):
    import math
    bars = []
    for i in range(n):
        x = i / (n - 1); r = (math.sin((i + 1) * 39.425) * 43758.5453) % 1
        h = 2 + 26 * math.sin(math.pi * x) ** 0.7 * (0.25 + 0.75 * r ** 1.6) * (0.65 + 0.35 * math.sin(x * 19))
        bars.append(f'<rect x="{i * 10 + 4}" y="{30 - h:.1f}" width="2" height="{2 * h:.1f}" rx="1"/>')
    stops = ''.join(f'<stop offset="{o}" style="stop-color:var(--{c})"/>' for o, c in ((0, 'cyan'), (0.36, 'blue'), (0.68, 'violet'), (1, 'pink')))
    return (f'<svg class="wave" viewBox="0 0 {n * 10} 60" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
            f'<defs><linearGradient id="neon-wave" gradientUnits="userSpaceOnUse" x1="0" x2="{n * 10}" y1="0" y2="0">{stops}</linearGradient></defs><g fill="url(#neon-wave)">{"".join(bars)}</g></svg>')
WAVE = wave_svg()

def pic(name, alt, eager=False):
    w, h = SHOTS[name]
    small = 400 if name == 'phone' else 1200
    big = 780 if name == 'phone' else 2000
    sizes = SIZES.get(name, '(min-width: 900px) 64vw, calc(100vw - 32px)')
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    return (f'<picture><source type="image/webp" srcset="/assets/studio/{name}-{small}.webp {small}w, /assets/studio/{name}-{big}.webp {big}w" sizes="{sizes}" />'
            f'<img src="/assets/studio/{name}.jpg" alt="{alt}" width="{w}" height="{h}" {load} decoding="async" /></picture>')

def ld(lang, t):
    page_id = t['url'] + '#page'
    app = {'@type': 'SoftwareApplication', '@id': SITE + '/#app', 'name': 'NeusicWave Studio', 'url': STUDIO, 'applicationCategory': 'MultimediaApplication',
           'applicationSubCategory': 'Digital audio workstation', 'operatingSystem': 'Any (web browser)', 'browserRequirements': 'A current web browser with JavaScript and Web Audio',
           'inLanguage': ['en', 'es'], 'description': t['desc'], 'screenshot': [f'{SITE}/assets/studio/{n}.jpg' for n in ('hero', 'playlist', 'browser', 'mixer', 'dj', 'phone')],
           'featureList': [x[1] for x in t['tour']], 'author': {'@type': 'Person', 'name': 'Anderson Paulino'}, 'publisher': {'@id': SITE + '/#org'},
           'offers': [{'@type': 'Offer', 'name': pl[0], 'price': p, 'priceCurrency': 'USD', 'url': STUDIO, 'description': f'{pl[2]}: ' + '; '.join(pl[3])}
                      for p, pl in zip(PRICES, t['plans'])]}
    return {'@context': 'https://schema.org', '@graph': [
        {'@type': 'Organization', '@id': SITE + '/#org', 'name': 'NeusicWave', 'url': SITE + '/', 'logo': SITE + '/apple-touch-icon.png', 'email': 'hello@neusicwave.com',
         'founder': {'@type': 'Person', 'name': 'Anderson Paulino'}, 'sameAs': ['https://www.tiktok.com/@neusicwave', 'https://www.instagram.com/neusicwave/']},
        {'@type': 'WebSite', '@id': SITE + '/#website', 'url': SITE + '/', 'name': 'NeusicWave', 'inLanguage': ['en', 'es'], 'publisher': {'@id': SITE + '/#org'}},
        {'@type': 'WebPage', '@id': page_id, 'url': t['url'], 'name': t['title'], 'description': t['desc'], 'inLanguage': lang, 'isPartOf': {'@id': SITE + '/#website'},
         'about': {'@id': SITE + '/#app'}, 'primaryImageOfPage': {'@type': 'ImageObject', 'url': f'{SITE}/assets/studio/hero.jpg', 'width': 1600, 'height': 1000}},
        app,
        {'@type': 'FAQPage', '@id': t['url'] + '#faq', 'inLanguage': lang, 'isPartOf': {'@id': page_id},
         'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in t['faq']]},
    ]}

def nw16(t):
    """The hero's drum machine, the NW-16: a picture of the case, a WebGL canvas that draws the pads, screen and knob over it (launch/src/pads.js),
    and an SVG on top with the labels and the buttons. Same 680x580 layout as Anderson's NeusicWave-Preview/Instrument design."""
    keys = ''.join(f'<g class="key" role="button" tabindex="0" aria-pressed="false" aria-label="{t["step"]} {i + 1}" transform="translate({88 + i % 4 * 102} {204 + i // 4 * 93})">'
                   f'<rect x="-46" y="-41" width="92" height="82" rx="10"/><text x="-31" y="-14">{i + 1:02}</text><rect class="lamp" x="-9" y="26" width="18" height="4" rx="2"/></g>' for i in range(16))
    rows = ''.join(f'<g class="row" role="button" tabindex="0" aria-pressed="{str(i == 0).lower()}" transform="translate(550 {195 + i * 59})">'
                   f'<rect x="-80" y="-25" width="160" height="50" rx="5"/><text text-anchor="middle" x="9" y="6">{r.upper()}</text></g>' for i, r in enumerate(t["rows"]))
    return f'''<div class="nw16"><img src="/assets/site/nw16-700.webp" srcset="/assets/site/nw16-700.webp 700w, /assets/site/nw16-1360.webp 1360w" sizes="(min-width: 1100px) 40vw, 86vw" alt="" width="680" height="580" decoding="async" /><canvas aria-hidden="true"></canvas>
        <svg viewBox="0 0 680 580" aria-label="NW-16">
          <image href="/assets/site/logo-72.webp" x="92" y="43" width="50" height="50" clip-path="circle(25px at 25px 25px)"/>
          <text x="117" y="118" text-anchor="middle" class="name">NeusicWave</text>
          <g class="mono"><text x="215" y="153">NW–16</text><text x="407" y="153">82 BPM</text><text x="538" y="153">VOL</text></g>
          <circle id="volume" cx="550" cy="82" r="60" tabindex="0" role="slider" aria-label="{t["vol"]}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="72"/>
          <g class="pads">{keys}{rows}</g>
          <g id="play" role="button" aria-pressed="false" aria-label="{t["play"]}" tabindex="0" transform="translate(550 473)"><rect x="-80" y="-50" width="160" height="100"/><path id="symbol" d="M-13-19L19 0-13 19Z"/></g>
        </svg></div>'''


def page(lang, t):
    go = f'<a class="btn go" href="{STUDIO}">{t["open"]}</a>'
    home = '/' if lang == 'en' else '/es/'
    alt_locale = 'es_LA' if lang == 'en' else 'en_US'
    ids = ('features', 'all', 'new', 'pricing', 'faq')
    nav = ''.join(f'<a href="#{i}">{n}</a>' for i, n in zip(ids, t['nav']))
    def tour_item(x):
        name, h, p, alt = x
        note = f'<p class="note">{t["dj_not"]}</p>' if name == 'dj' else ''
        if name in CLIPS:
            cw, ch = CLIPS[name]
            fig = f'<video class="live" muted loop playsinline preload="none" poster="/assets/studio/clips/{name}.jpg" width="{cw}" height="{ch}" aria-label="{alt}"><source src="/assets/studio/clips/{name}.mp4" type="video/mp4" /></video>'
        else:
            fig = pic(name, alt)
        return f'<article class="shot {name}" id="{name}"><figure>{fig}</figure><div class="say"><h3>{h}</h3><p>{p}</p>{note}</div></article>'
    tour = ''.join(tour_item(x) for x in t['tour'])
    items = lambda k: ''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a, b in t[k])
    news, everything, coming = items('news'), items('all'), items('next')
    dl = f'<a class="btn" href="{DOWNLOAD}">{t["dl"]}</a><a class="btn" href="{DOWNLOAD_LINUX}">{t["dl_l"]}</a>'
    apps = f'<span>{t["apps"]} <a href="{DOWNLOAD}">Windows</a> · <a href="{DOWNLOAD_LINUX}">Linux</a></span>'
    def plan(i, n, p, s, li):
        return f'<article{" class=best" if i == 2 else ""}><h3>{n}</h3><p class="price">{p} <small>{s}</small></p><ul>' + ''.join(f'<li>{x}</li>' for x in li) + '</ul></article>'
    plans = ''.join(plan(i, *x) for i, x in enumerate(t['plans']))
    faq = ''.join(f'<div class="qa"><h3>{q}</h3><p>{a}</p></div>' for q, a in t['faq'])
    ld_json = json.dumps(ld(lang, t), ensure_ascii=False, separators=(',', ':'))
    share = SITE + t['share']
    return f'''<!doctype html>
<html lang="{lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#040612" />
  <title>{t["title"]}</title>
  <meta name="description" content="{t["desc"]}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <meta name="author" content="Anderson Paulino" />
  <link rel="canonical" href="{t["url"]}" />
  <link rel="alternate" hreflang="en" href="{SITE}/" />
  <link rel="alternate" hreflang="es" href="{SITE}/es/" />
  <link rel="alternate" hreflang="x-default" href="{SITE}/" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="NeusicWave" />
  <meta property="og:locale" content="{t["locale"]}" />
  <meta property="og:locale:alternate" content="{alt_locale}" />
  <meta property="og:url" content="{t["url"]}" />
  <meta property="og:title" content="{t["og_t"]}" />
  <meta property="og:description" content="{t["og_d"]}" />
  <meta property="og:image" content="{share}" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="{t["og_alt"]}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="{t["og_t"]}" />
  <meta name="twitter:description" content="{t["og_d"]}" />
  <meta name="twitter:image" content="{share}" />
  <meta name="twitter:image:alt" content="{t["og_alt"]}" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="icon" href="/favicon.png" type="image/png" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  <link rel="preload" href="/assets/fonts/archivo-latin.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" as="image" type="image/webp" imagesrcset="/assets/studio/hero-1200.webp 1200w, /assets/studio/hero-2000.webp 2000w" imagesizes="{SIZES["hero"]}" fetchpriority="high" />
  <link rel="stylesheet" href="/css/site/launch.css?v=35" />
  <script type="application/ld+json">{ld_json}</script>
</head>
<body>
  <a class="skip" href="#main">{t["skip"]}</a>
  <header class="top">
    <a class="brand" href="{home}"><img src="/assets/site/logo-72.webp" alt="" width="36" height="36" /><span>NeusicWave</span></a>
    <nav aria-label="Main">{nav}</nav>
    <a class="lang" href="{t["other"][0]}" hreflang="{t["other"][2]}" lang="{t["other"][2]}">{t["other"][1]}</a>
    {go}
  </header>

  <main id="main">
    <section class="hero" aria-labelledby="title">
      <div class="copy">
      <h1 id="title"><span class="l"><span>{t["h1"][0]}</span></span> <span class="l"><span>{t["h1"][1]}</span></span></h1>
      <div class="pitch">
        <p class="lead">{t["lead"]}</p>
        <p class="acts">{go}<a class="btn" href="#pricing">{t["see"]}</a></p>
        <p class="facts">{"<span>" + "</span><span>".join(t["facts"]) + "</span>"}{apps}</p>
      </div>
      </div>
      <div class="deck">{nw16(t)}</div>
      <figure class="screen">{pic("hero", t["hero_alt"], eager=True)}</figure>
    </section>

    <section class="world" aria-label="{t["world_l"]}">
      <div class="stage"><canvas aria-hidden="true"></canvas><ol class="cap">{"".join(f"<li><h2>{a}</h2><p>{b}</p></li>" for a, b in t["world"])}</ol></div>
    </section>

    <section class="tour" id="features" aria-labelledby="features-h">
      <div class="head"><h2 id="features-h">{t["in_h"]}</h2><p>{t["in_p"]}</p></div>
      {tour}
    </section>

    <section class="new" id="all" aria-labelledby="all-h">
      <div class="head"><h2 id="all-h">{t["all_h"]}</h2><p>{t["all_p"]}</p></div>
      <ul>{everything}</ul>
    </section>

    <section class="new" id="next" aria-labelledby="next-h">
      <div class="head"><h2 id="next-h">{t["next_h"]}</h2><p>{t["next_p"]}</p></div>
      <ul>{coming}</ul>
    </section>

    <section class="new" id="new" aria-labelledby="new-h">
      <div class="head"><h2 id="new-h">{t["new_h"]}</h2><p>{t["new_p"]}</p></div>
      <ul>{news}</ul>
    </section>

    <section class="prices" id="pricing" aria-labelledby="pricing-h">
      <h2 id="pricing-h">{t["pr_h"]}</h2>
      <div class="plans">{plans}</div>
      <p class="acts">{go}{dl}</p>
      <p class="fine">{t["dl_fine"]}</p>
      <p class="fine">{t["fine"]}</p>
    </section>

    <section class="faq" id="faq" aria-labelledby="faq-h">
      <h2 id="faq-h">{t["faq_h"]}</h2>
      {faq}
    </section>

    <section class="also" aria-labelledby="also-h">
      <h2 id="also-h">{t["also_h"]}</h2>
      <div class="pair">
        <article class="pack"><h3>{t["pk_h"]}</h3><p class="price">{t["pk_price"]}</p><p>{t["pk_p"]}</p><p class="fine">{t["pk_addon"]}</p><p class="acts"><a class="btn" href="/release-pack/">{t["pk_btn"]}</a>{t["pk_note"]}</p></article>
        <article class="book"><img src="/books/monetize-your-music-cover.jpg" alt="{t["bk_alt"]}" width="832" height="1248" loading="lazy" decoding="async" /><div><h3>{t["bk_h"]}</h3><p>{t["bk_p"]}</p><p class="acts"><a class="btn" href="/books/">{t["bk_btn"]}</a><a class="btn" href="https://www.amazon.com/dp/B0H962CWC6" rel="noopener">{t["bk_amz"]}</a></p></div></article>
      </div>
    </section>
  </main>

  <footer class="foot">
    {WAVE}
    <p class="mark">NeusicWave</p>
    <nav aria-label="Footer"><a href="{STUDIO}">NeusicWave Studio</a><a href="/release-pack/">Release Pack</a><a href="/books/">Books</a><a href="{TERMS}">{t["terms"]}</a><a href="{PRIVACY}">{t["privacy"]}</a><a href="https://www.tiktok.com/@neusicwave" rel="me noopener">TikTok</a><a href="https://www.instagram.com/neusicwave/" rel="me noopener">Instagram</a></nav>
    <p>{t["made"]} · <a href="mailto:hello@neusicwave.com">hello@neusicwave.com</a></p>
  </footer>
  {REF_JS}
  {CLIP_JS}
  <script type="module" src="/scripts/site/main.js?v=54"></script>
<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{{"token": "68c7ef0c25164ef5bee363e8338dc61b"}}'></script><!-- End Cloudflare Web Analytics -->
<!-- Site Pulse: cookie-less page views, clicks and time on page (see the Privacy Policy) --><script src="https://site-pulse.bns-foundry-site.workers.dev/p.js" data-s="nw" defer></script>
</body>
</html>
'''
assert T['en'].keys() == T['es'].keys(), 'English and Spanish must have the same keys'
assert all(pl[1] == '$' + p for t in T.values() for p, pl in zip(PRICES, t['plans'])), 'the plans and the JSON-LD prices differ'
assert all(len(T['en'][k]) == len(T['es'][k]) for k in ('tour', 'news', 'plans', 'faq', 'nav', 'all', 'next')), 'English and Spanish lists must match'
for lang, t in T.items():
    p = os.path.join(ROOT, t['path']); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(page(lang, t)); print(t['path'], 'written')
