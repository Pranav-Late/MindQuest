/* ==========================================================================
   The Detective's Case — Verified Case Bank & Helpers
   12 original deterministic mysteries (4 Easy, 4 Medium, 4 Hard) + Tutorial.
   Every clue, contradiction, timeline, connection, and solution is static
   and internally consistent. Zero external APIs or random contradictions.
   ========================================================================== */

export const DETECTIVES_CASE_CONFIG = {
  gameId: 'detectives-case',
  title: "The Detective's Case",
  subtitle: 'Mystery & Deductive Reasoning',
  maxHints: 3,
  maxAccusationAttempts: 2,
  difficulties: {
    easy: {
      id: 'easy',
      label: 'Easy',
      suspects: 3,
      clues: 4,
      timeSeconds: 360,
      estTime: '4–6 min',
      description: '3 suspects, 4 clues, direct contradictions, clearer hints.',
    },
    medium: {
      id: 'medium',
      label: 'Medium',
      suspects: 4,
      clues: 6,
      timeSeconds: 480,
      estTime: '6–8 min',
      description: '4 suspects, 6 clues, connected evidence and alibi elimination.',
    },
    hard: {
      id: 'hard',
      label: 'Hard',
      suspects: 5,
      clues: 8,
      timeSeconds: 600,
      estTime: '8–10 min',
      description: '5 suspects, 8 clues, valid red herrings and multi-step deduction.',
    },
  },
};

export const FORMAT_LABELS = {
  contradiction: 'Contradiction Check',
  timeline: 'Timeline Order',
  connection: 'Clue Connection',
  comparison: 'Evidence Comparison',
  deduction: 'Multi-Step Deduction',
};

export const TUTORIAL_CASE = {
  id: 'case-tutorial',
  number: 'PRACTICE',
  title: 'The Spilled Inkwell',
  difficulty: 'easy',
  format: 'contradiction',
  summary:
    'A quick warm-up: someone knocked over the emerald inkwell in the study between 2:00 PM and 2:30 PM. Inspect the clues, spot the false alibi, and solve it!',
  suspects: [
    {
      id: 'tut-a',
      name: 'Maya Sen',
      role: 'Editor',
      statement: 'I never left the balcony after 1:50 PM. I hate fountain pens anyway.',
      info: 'Wore a cream linen shawl all afternoon.',
      motive: 'Wanted to delay the afternoon print deadline.',
      portrait: { skin: '#d9a77e', hair: '#2c1e16', hairStyle: 'bob', outfit: '#245e5e', glasses: true, hat: null, accessory: 'scarf' },
    },
    {
      id: 'tut-b',
      name: 'Kabir Rao',
      role: 'Illustrator',
      statement: 'I stayed in the kitchen brewing tea until 2:45 PM. My hands are spotless.',
      info: 'Was seen walking past the study hallway at 2:10 PM.',
      motive: 'Was upset about his rejected cover sketch.',
      portrait: { skin: '#c48f65', hair: '#1f1612', hairStyle: 'short', outfit: '#7d2c36', glasses: false, hat: null, accessory: 'tie' },
    },
  ],
  clues: [
    {
      id: 'tc1',
      title: 'Teacup on the Desk',
      type: 'cup',
      location: 'Study desk',
      summary: 'A warm mug of cardamom tea sits next to the spilled bottle.',
      hiddenDetail: 'A smear of fresh emerald ink marks the handle — held by someone with wet ink on their fingers.',
      isKey: true,
    },
    {
      id: 'tc2',
      title: 'Hallway Coat Hook',
      type: 'fabric',
      location: 'Outside the study',
      summary: 'A cloth handkerchief hangs loosely on the brass hook.',
      hiddenDetail: 'Embroidered with the initials "K.R." and stained bright emerald along the corner.',
      isKey: true,
    },
  ],
  contradiction: {
    suspectId: 'tut-b',
    clueId: 'tc2',
    prompt: 'Which suspect statement contradicts the Hallway Coat Hook clue?',
    explanation: 'Kabir claimed he stayed in the kitchen with spotless hands, yet his emerald-stained handkerchief hangs right outside the study.',
  },
  culpritId: 'tut-b',
  keyEvidenceIds: ['tc1', 'tc2'],
  reasoning: 'Both the ink-stained teacup and Kabir’s monogrammed emerald handkerchief place him inside the study during the spill, contradicting his kitchen alibi.',
};

export const CASES = [
  /* ========================================================================
     EASY CASES (4) — 3 Suspects, 4 Clues each
     ======================================================================== */
  {
    id: 'case-01',
    number: 'CASE #01',
    title: 'The Missing Trophy',
    difficulty: 'easy',
    format: 'contradiction',
    estimatedTime: '4 min',
    summary:
      'The silver debating trophy vanished from the locked display cabinet in Oakridge Hall between 4:00 PM and 4:45 PM during the rainstorm. Only three people entered the corridor.',
    suspects: [
      {
        id: 's1',
        name: 'Rohan Mehta',
        role: 'Debate Captain',
        statement: 'I left school at 3:55 PM sharp before the rain even started. My shoes never got wet.',
        info: 'Knows the trophy cabinet gets polished every Friday.',
        motive: 'Was rumoured to be worried about sharing captaincy next term.',
        portrait: { skin: '#c89268', hair: '#211814', hairStyle: 'wavy', outfit: '#245e5e', glasses: false, hat: null, accessory: 'tie' },
      },
      {
        id: 's2',
        name: 'Elena Brooks',
        role: 'School Caretaker',
        statement: 'I unlocked the cabinet at 3:30 PM to dust it, then relocked it and hung the spare key in the office.',
        info: 'Keeps a neat logbook of every key she signs out.',
        motive: 'No known grievance; has worked at Oakridge for 14 years.',
        portrait: { skin: '#e8c4a6', hair: '#6b4c35', hairStyle: 'bun', outfit: '#6a523e', glasses: true, hat: null, accessory: 'apron' },
      },
      {
        id: 's3',
        name: 'Tariq Ali',
        role: 'Equipment Monitor',
        statement: 'I was stacking chairs in the auditorium from 4:00 PM to 5:00 PM with the stage door propped open.',
        info: 'Always carries a red chalk marker for marking floor spaces.',
        motive: 'Was fined last week for losing a microphone cable.',
        portrait: { skin: '#b98258', hair: '#1d1612', hairStyle: 'short', outfit: '#7d2c36', glasses: false, hat: 'cap', accessory: 'badge' },
      },
    ],
    clues: [
      {
        id: 'c1',
        title: 'Muddy Footprint',
        type: 'footprint',
        location: 'Beneath the trophy cabinet',
        summary: 'A single wet footprint left beside the open glass panel.',
        hiddenDetail: 'Size 9 athletic sneaker with red courtyard clay — the same clay that only became muddy when rain began at 4:10 PM.',
        isKey: true,
      },
      {
        id: 'c2',
        title: 'Sign-Out Logbook',
        type: 'document',
        location: 'Caretaker office',
        summary: 'Paper ledger tracking corridor key checkouts.',
        hiddenDetail: 'Elena returned the spare key at 3:40 PM, and someone signed it out again at 4:15 PM with hasty initials "R.M."',
        isKey: true,
      },
      {
        id: 'c3',
        title: 'Auditorium Attendance Sheet',
        type: 'document',
        location: 'Main stage desk',
        summary: 'Choir teacher’s note listing helpers during rehearsal.',
        hiddenDetail: 'Confirms Tariq helped arrange 40 chairs from 4:00 PM to 4:50 PM in full view of the choir.',
        isKey: false,
      },
      {
        id: 'c4',
        title: 'Rain Gauge Card',
        type: 'clock',
        location: 'Courtyard wall',
        summary: 'Weather club sheet recording the storm.',
        hiddenDetail: 'Dry skies until 4:08 PM, followed by heavy downpour until 4:40 PM. Nobody could get wet shoes before 4:08 PM.',
        isKey: false,
      },
    ],
    contradiction: {
      suspectId: 's1',
      clueId: 'c2',
      prompt: 'Which suspect’s statement directly contradicts the Sign-Out Logbook and Muddy Footprint?',
      explanation: 'Rohan claimed he left at 3:55 PM before the rain, yet the key log shows "R.M." signed out the spare key at 4:15 PM right after the rain began at 4:08 PM.',
    },
    connectionPairs: [['c1', 'c4'], ['c2', 'c4']],
    timeline: null,
    keyEvidenceIds: ['c1', 'c2'],
    culpritId: 's1',
    hints: [
      'Inspect the Rain Gauge Card and Sign-Out Logbook to verify who was still in the building after 4:08 PM.',
      'Compare Rohan’s claim about leaving at 3:55 PM with the 4:15 PM entry in the Sign-Out Logbook.',
      'The initials "R.M." and the post-rain muddy footprint both point directly at Rohan Mehta.',
    ],
    reasoningOptions: [
      {
        id: 'r1',
        text: 'Rohan left at 3:55 PM, so only Elena could have opened the cabinet with the spare key.',
        isCorrect: false,
      },
      {
        id: 'r2',
        text: 'The logbook proves "R.M." signed out the key at 4:15 PM during the storm, contradicting Rohan’s alibi and matching the fresh muddy footprint.',
        isCorrect: true,
      },
      {
        id: 'r3',
        text: 'Tariq had red chalk, which proves he left the red clay footprint by the cabinet.',
        isCorrect: false,
      },
    ],
    solutionSummary:
      'Tariq is cleared by the choir attendance sheet, and Elena returned the key at 3:40 PM. The hasty 4:15 PM "R.M." key checkout and the muddy footprint made after the rain began at 4:08 PM prove Rohan Mehta took the trophy.',
  },

  {
    id: 'case-02',
    number: 'CASE #02',
    title: 'The Library Mystery',
    difficulty: 'easy',
    format: 'timeline',
    estimatedTime: '4 min',
    summary:
      'A hand-drawn map page was carefully sliced from the 1924 Maritime Atlas in the quiet reading room. Put the afternoon events in order to find who had the book last.',
    suspects: [
      {
        id: 's1',
        name: 'Priya Nair',
        role: 'History Student',
        statement: 'I returned the atlas to the reserve shelf before the 3:00 PM bell and grabbed a novel instead.',
        info: 'Collects vintage postcards as a hobby.',
        motive: 'Writing a thesis on historic sea routes.',
        portrait: { skin: '#c48f65', hair: '#1d1612', hairStyle: 'long', outfit: '#7d2c36', glasses: true, hat: null, accessory: 'scarf' },
      },
      {
        id: 's2',
        name: 'Arthur Cole',
        role: 'Archivist',
        statement: 'I checked the atlas right after closing at 4:00 PM and discovered the missing page immediately.',
        info: 'Wears white cotton gloves when inspecting rare books.',
        motive: 'Would lose his bonus if a rare book went missing.',
        portrait: { skin: '#ecd0b8', hair: '#9aa0a6', hairStyle: 'short', outfit: '#4a4036', glasses: true, hat: null, accessory: 'tie' },
      },
      {
        id: 's3',
        name: 'Samira Haddad',
        role: 'Bookbinder',
        statement: 'I stopped by at 3:20 PM only to repair the lamp cord. I never touched the atlas.',
        info: 'Carries a sharp brass ruler and craft knife in her satchel.',
        motive: 'Runs an online print shop that sells map reproductions.',
        portrait: { skin: '#d8a882', hair: '#2e1f18', hairStyle: 'bob', outfit: '#245e5e', glasses: false, hat: null, accessory: 'apron' },
      },
    ],
    clues: [
      {
        id: 'c1',
        title: 'Digital Desk Scan',
        type: 'document',
        location: 'Reserve counter',
        summary: 'Automatic barcode log from the reserve desk.',
        hiddenDetail: 'At 2:45 PM Priya checked out the atlas; at 2:55 PM it was scanned back in and placed on the oak trolley.',
        isKey: false,
      },
      {
        id: 'c2',
        title: 'Brass Ruler Shaving',
        type: 'tool',
        location: 'Atlas spine crease',
        summary: 'Tiny curled scrap stuck between pages 42 and 43.',
        hiddenDetail: 'A ribbon of gold-leaf adhesive tape used exclusively by bookbinders to guide straight cuts.',
        isKey: true,
      },
      {
        id: 'c3',
        title: 'Reading Room Photo',
        type: 'photo',
        location: 'Newsletter camera',
        summary: 'A candid shot taken from the mezzanine at 3:22 PM.',
        hiddenDetail: 'Shows Samira bent over the oak trolley with the open atlas directly beside her craft satchel.',
        isKey: true,
      },
      {
        id: 'c4',
        title: 'Closing Inspection Form',
        type: 'document',
        location: 'Archivist clipboard',
        summary: 'Arthur’s signed 4:00 PM check.',
        hiddenDetail: 'Records the sliced map on page 42 and immediately alerts the head librarian at 4:02 PM.',
        isKey: false,
      },
    ],
    timeline: [
      { id: 't1', label: 'Priya scans the Maritime Atlas out at the reserve desk.', timeLabel: '2:45 PM', order: 1 },
      { id: 't2', label: 'Priya returns the intact atlas to the oak trolley.', timeLabel: '2:55 PM', order: 2 },
      { id: 't3', label: 'Newsletter photo shows Samira leaning over the open atlas.', timeLabel: '3:22 PM', order: 3 },
      { id: 't4', label: 'Arthur discovers the missing page and signs the closing form.', timeLabel: '4:00 PM', order: 4 },
    ],
    connectionPairs: [['c2', 'c3']],
    contradiction: null,
    keyEvidenceIds: ['c2', 'c3'],
    culpritId: 's3',
    hints: [
      'Order the timeline carefully to see who had access to the oak trolley between 2:55 PM and 4:00 PM.',
      'Inspect the Brass Ruler Shaving and the Reading Room Photo for matching details.',
      'Samira claimed she never touched the atlas, but the 3:22 PM photo and binder’s tape prove otherwise.',
    ],
    reasoningOptions: [
      {
        id: 'r1',
        text: 'Priya checked the atlas out first, so she must have removed the page during her thesis research.',
        isCorrect: false,
      },
      {
        id: 'r2',
        text: 'Arthur discovered the missing page, which means he cut it out before locking the room.',
        isCorrect: false,
      },
      {
        id: 'r3',
        text: 'The 3:22 PM photo places Samira over the open atlas after Priya returned it, and the bookbinder’s gold-leaf tape inside the spine matches her kit.',
        isCorrect: true,
      },
    ],
    solutionSummary:
      'Priya scanned the atlas back in before 3:00 PM. At 3:22 PM, Samira was photographed right over the open atlas despite denying touching it, and binder’s tape inside the cut crease links straight to her craft satchel.',
  },

  {
    id: 'case-03',
    number: 'CASE #03',
    title: 'The Midnight Message',
    difficulty: 'easy',
    format: 'comparison',
    estimatedTime: '4 min',
    summary:
      'Someone slipped a forged notice cancelling the charity concert under the principal’s door at midnight. Compare the note’s details against the three suspects’ clues.',
    suspects: [
      {
        id: 's1',
        name: 'Devon Patel',
        role: 'Radio Host',
        statement: 'I recorded my late playlist from home and sent the MP3 at 11:45 PM.',
        info: 'Types notes on a green typewriter he keeps on his studio desk.',
        motive: 'Wanted fewer weekend events scheduled near his broadcast.',
        portrait: { skin: '#c48f65', hair: '#231a15', hairStyle: 'short', outfit: '#245e5e', glasses: false, hat: null, accessory: 'headphones' },
      },
      {
        id: 's2',
        name: 'Clara Lind',
        role: 'Stage Designer',
        statement: 'I painted backdrops until 10:30 PM, locked the wing, and never visited the office hallway.',
        info: 'Always carries violet gel-pen markers for lighting sketches.',
        motive: 'Complained the concert backdrop was impossible to finish on time.',
        portrait: { skin: '#ecd0b8', hair: '#a06a38', hairStyle: 'long', outfit: '#7d2c36', glasses: false, hat: null, accessory: 'scarf' },
      },
      {
        id: 's3',
        name: 'Omar Farooq',
        role: 'Ticket Treasurer',
        statement: 'I balanced the cash box in the gym booth at 11:30 PM and locked up at midnight.',
        info: 'Writes strictly in blue ballpoint pen using neat block letters.',
        motive: 'Frustrated by extra accounting paperwork.',
        portrait: { skin: '#b57c52', hair: '#1c1512', hairStyle: 'wavy', outfit: '#6a523e', glasses: true, hat: null, accessory: 'badge' },
      },
    ],
    clues: [
      {
        id: 'c1',
        title: 'The Forged Notice',
        type: 'envelope',
        location: 'Principal’s doormat',
        summary: 'Short handwritten note folded neatly into thirds.',
        hiddenDetail: 'Written in violet gel-pen ink with a tiny smudge of teal stage paint on the back fold.',
        isKey: true,
      },
      {
        id: 'c2',
        title: 'Backstage Paint Tray',
        type: 'tool',
        location: 'Stage wing table',
        summary: 'Open plastic tray containing three wet brushes.',
        hiddenDetail: 'Fresh teal stage paint — identical hue to the smudge found on the forged notice.',
        isKey: true,
      },
      {
        id: 'c3',
        title: 'Radio Upload Receipt',
        type: 'document',
        location: 'Studio server log',
        summary: 'Timestamped server record for Devon’s broadcast.',
        hiddenDetail: 'Shows upload from Devon’s home IP address continuously from 11:10 PM to 12:15 AM.',
        isKey: false,
      },
      {
        id: 'c4',
        title: 'Ledger Page #18',
        type: 'document',
        location: 'Gym ticket booth',
        summary: 'Evening ticket tally signed by Omar.',
        hiddenDetail: 'Neat block capitals in blue ballpoint pen — completely different handwriting and ink from the forged notice.',
        isKey: false,
      },
    ],
    comparisonPair: ['c1', 'c2'],
    connectionPairs: [['c1', 'c2']],
    contradiction: null,
    keyEvidenceIds: ['c1', 'c2'],
    culpritId: 's2',
    hints: [
      'Compare the Forged Notice side-by-side with the Backstage Paint Tray.',
      'Check the ink colour AND the paint smudge on the back fold of the note.',
      'Devon’s IP log and Omar’s blue ballpoint ledger both clear them; Clara paints backdrops and uses violet gel-pen markers.',
    ],
    reasoningOptions: [
      {
        id: 'r1',
        text: 'The forged notice uses violet gel ink and carries a smudge of the exact teal stage paint from Clara’s backdrop tray.',
        isCorrect: true,
      },
      {
        id: 'r2',
        text: 'Devon stayed up past midnight, which means he must have walked over to slip the note under the door.',
        isCorrect: false,
      },
      {
        id: 'r3',
        text: 'Omar was closest to the main hall at midnight, so he is the most likely writer.',
        isCorrect: false,
      },
    ],
    solutionSummary:
      'Comparing the Forged Notice with the Backstage Paint Tray reveals matching violet gel-pen ink and a smudge of wet teal backdrop paint — tying the note directly to Clara Lind.',
  },

  {
    id: 'case-04',
    number: 'CASE #04',
    title: 'The Forgotten Password',
    difficulty: 'easy',
    format: 'connection',
    estimatedTime: '4 min',
    summary:
      'Someone changed the student council laptop’s password and wiped the draft budget spreadsheet. Connect the two linked clues to uncover who used the machine last.',
    suspects: [
      {
        id: 's1',
        name: 'Nadia Gomez',
        role: 'Secretary',
        statement: 'I typed the meeting minutes at 1:00 PM, logged out, and walked straight to chemistry lab.',
        info: 'Keeps her mint lozenges in a tiny silver tin.',
        motive: 'Was embarrassed about an accounting typo in the draft.',
        portrait: { skin: '#d8a47c', hair: '#2c1e16', hairStyle: 'bun', outfit: '#245e5e', glasses: true, hat: null, accessory: 'badge' },
      },
      {
        id: 's2',
        name: 'Benji Park',
        role: 'Sports Rep',
        statement: 'I haven’t touched that laptop all week. I keep all my forms on my phone.',
        info: 'Right-handed; loves drinking iced lemon soda after practice.',
        motive: 'The draft budget reduced funding for the table-tennis club.',
        portrait: { skin: '#e8c6a6', hair: '#1d1612', hairStyle: 'short', outfit: '#7d2c36', glasses: false, hat: 'cap', accessory: 'tie' },
      },
      {
        id: 's3',
        name: 'Grace Okafor',
        role: 'Vice President',
        statement: 'I looked at the shared folder from the library desktop at 2:30 PM and saw it was locked.',
        info: 'Always carries a bright mustard binder.',
        motive: 'Wants to push her science fair proposal ahead of sports.',
        portrait: { skin: '#8e5a38', hair: '#1a120f', hairStyle: 'bob', outfit: '#8c6b2f', glasses: true, hat: null, accessory: 'scarf' },
      },
    ],
    clues: [
      {
        id: 'c1',
        title: 'Sticky Keyboard Key',
        type: 'device',
        location: 'Council laptop',
        summary: 'The Enter key feels slightly tacky to the touch.',
        hiddenDetail: 'Trace residue tests as sweet citrus soda — spilled recently beside the right edge of the trackpad.',
        isKey: true,
      },
      {
        id: 'c2',
        title: 'Wi-Fi Login Alert',
        type: 'device',
        location: 'Router status panel',
        summary: 'Shows active password changes on the laptop.',
        hiddenDetail: 'Password changed at 2:12 PM — right after a tablet named "Benji-TT" disconnected beside the council room.',
        isKey: true,
      },
      {
        id: 'c3',
        title: 'Chemistry Attendance Slip',
        type: 'document',
        location: 'Lab folder',
        summary: 'Timed lab sign-in sheet.',
        hiddenDetail: 'Confirms Nadia checked into chemistry lab at 1:15 PM and stayed until 2:45 PM.',
        isKey: false,
      },
      {
        id: 'c4',
        title: 'Library Desktop Log',
        type: 'document',
        location: 'Library IT desk',
        summary: 'Terminal history for desktop #4.',
        hiddenDetail: 'Shows Grace signed into the library desktop from 2:05 PM to 2:40 PM.',
        isKey: false,
      },
    ],
    connectionPairs: [['c1', 'c2']],
    contradiction: null,
    keyEvidenceIds: ['c1', 'c2'],
    culpritId: 's2',
    hints: [
      'Pin the Sticky Keyboard Key and Wi-Fi Login Alert to the Investigation Board and connect them.',
      'Check which alibis are confirmed by official sign-in sheets (chemistry lab and library IT desk).',
      'Both citrus soda on the keyboard and the 2:12 PM tablet disconnect point to Benji Park.',
    ],
    reasoningOptions: [
      {
        id: 'r1',
        text: 'Grace viewed the shared folder at 2:30 PM, so she must have locked it first.',
        isCorrect: false,
      },
      {
        id: 'r2',
        text: 'The citrus soda residue matches Benji’s habit, and his tablet disconnected beside the council room at the exact minute the password changed (2:12 PM).',
        isCorrect: true,
      },
      {
        id: 'r3',
        text: 'Nadia was the last person to type minutes at 1:00 PM, so she must have reset the password later.',
        isCorrect: false,
      },
    ],
    solutionSummary:
      'Official logs clear both Nadia and Grace during the 2:12 PM lockout. The citrus soda on the Enter key paired with Benji’s tablet disconnecting right outside at 2:12 PM identifies Benji Park.',
  },

  /* ========================================================================
     MEDIUM CASES (4) — 4 Suspects, 6 Clues each
     ======================================================================== */
  {
    id: 'case-05',
    number: 'CASE #05',
    title: 'The Missing Painting',
    difficulty: 'medium',
    format: 'connection',
    estimatedTime: '6 min',
    summary:
      'During a 12-minute gallery blackout at 7:30 PM, the small watercolour "Harbour Dawn" vanished from the east wall. Four guests were on the floor. Connect the clues to expose the thief.',
    suspects: [
      {
        id: 's1',
        name: 'Victor Hale',
        role: 'Art Dealer',
        statement: 'I stood by the marble fountain the whole blackout talking to the curator’s assistant.',
        info: 'Carries a wide leather portfolio tube under his left arm.',
        motive: 'Tried to buy "Harbour Dawn" earlier and was refused.',
        portrait: { skin: '#e6c2a2', hair: '#4a3d35', hairStyle: 'short', outfit: '#2c2825', glasses: true, hat: null, accessory: 'tie' },
      },
      {
        id: 's2',
        name: 'Meera Joshi',
        role: 'Lighting Technician',
        statement: 'I ran straight to the basement breaker panel at 7:31 PM to flip the circuit back on.',
        info: 'Wears thick insulated boots and keeps a small brass flashlight.',
        motive: 'Was recently warned about overdue overtime claims.',
        portrait: { skin: '#c48f65', hair: '#1d1612', hairStyle: 'bun', outfit: '#245e5e', glasses: false, hat: null, accessory: 'badge' },
      },
      {
        id: 's3',
        name: 'Julian Reyes',
        role: 'Painter',
        statement: 'I stayed on the west balcony sipping sparkling water until the lights returned at 7:42 PM.',
        info: 'Wears a tweed jacket speckled faintly with white chalk.',
        motive: 'Believes the painting copied his own composition.',
        portrait: { skin: '#d8a47c', hair: '#2c1e16', hairStyle: 'wavy', outfit: '#7d2c36', glasses: false, hat: 'beret', accessory: 'scarf' },
      },
      {
        id: 's4',
        name: 'Hannah Lindholm',
        role: 'Gallery Intern',
        statement: 'I guided guests toward the lobby door during the dark and never went near the east wall.',
        info: 'Wears a silver locket and keeps the gift-shop keycard.',
        motive: 'No obvious motive, though she looked nervous.',
        portrait: { skin: '#f0d6be', hair: '#a06a38', hairStyle: 'bob', outfit: '#8c6b2f', glasses: true, hat: null, accessory: 'badge' },
      },
    ],
    clues: [
      {
        id: 'c1',
        title: 'White Chalk Thread',
        type: 'fabric',
        location: 'Empty wall hook',
        summary: 'A single coarse tweed thread snagged on the brass hook.',
        hiddenDetail: 'Brown wool tweed dusted with faint white chalk — matching a painter’s work jacket.',
        isKey: true,
      },
      {
        id: 'c2',
        title: 'Broken Glass Ring',
        type: 'cup',
        location: 'East corridor radiator',
        summary: 'Wet ring left by a chilled drink glass.',
        hiddenDetail: 'Sparkling mineral water with lime peel — the only drink served on the west balcony bar.',
        isKey: true,
      },
      {
        id: 'c3',
        title: 'Breaker Room Card Swipe',
        type: 'device',
        location: 'Basement door',
        summary: 'Electronic access log during the outage.',
        hiddenDetail: 'Meera swiped in at 7:31 PM and stayed in the basement until power restored at 7:42 PM.',
        isKey: false,
      },
      {
        id: 'c4',
        title: 'Curator Assistant’s Note',
        type: 'document',
        location: 'Information desk',
        summary: 'Witness statement written at 8:00 PM.',
        hiddenDetail: 'Confirms Victor Hale held her phone flashlight beside the fountain the entire blackout.',
        isKey: false,
      },
      {
        id: 'c5',
        title: 'Empty Portfolio Tube',
        type: 'tool',
        location: 'Coat check',
        summary: 'Victor’s leather tube inspected at the exit.',
        hiddenDetail: 'Contains only two rolled exhibition posters — completely dry and untouched.',
        isKey: false,
      },
      {
        id: 'c6',
        title: 'Door Chime Sensor',
        type: 'clock',
        location: 'West balcony doorway',
        summary: 'Motion sensor linking the balcony to the east corridor.',
        hiddenDetail: 'Triggered open at 7:34 PM and again at 7:39 PM — enough time to cross to the east wall.',
        isKey: true,
      },
    ],
    connectionPairs: [['c1', 'c2'], ['c2', 'c6']],
    contradiction: {
      suspectId: 's3',
      clueId: 'c6',
      prompt: 'Which suspect’s alibi collapses when connected to the Door Chime Sensor and Broken Glass Ring?',
      explanation: 'Julian claimed he stayed on the west balcony, yet the balcony doorway opened at 7:34 PM and a sparkling water ring plus chalk-dusted tweed thread were found at the east wall.',
    },
    timeline: null,
    keyEvidenceIds: ['c1', 'c2', 'c6'],
    culpritId: 's3',
    hints: [
      'Start by checking the official records that clear Victor and Meera.',
      'Connect the White Chalk Thread, Broken Glass Ring, and Door Chime Sensor on the board.',
      'Only Julian Reyes wears a chalk-dusted tweed jacket AND was drinking sparkling water from the west balcony.',
    ],
    reasoningOptions: [
      {
        id: 'r1',
        text: 'Victor wanted to buy the painting earlier, so his portfolio tube proves he planned the theft.',
        isCorrect: false,
      },
      {
        id: 'r2',
        text: 'The balcony door sensor logged movement at 7:34 PM, a sparkling-water ring was left near the east wall, and chalk-dusted tweed snagged directly on the empty hook — all pointing to Julian Reyes.',
        isCorrect: true,
      },
      {
        id: 'r3',
        text: 'Meera controlled the breaker panel, so she must have caused the blackout and stolen the painting herself.',
        isCorrect: false,
      },
    ],
    solutionSummary:
      'Victor is cleared by the assistant and an empty portfolio tube; Meera was locked in the basement breaker room. The west-balcony sensor triggered at 7:34 PM, leaving a lime sparkling-water ring and a chalk-speckled tweed thread on the empty hook — proving Julian Reyes took "Harbour Dawn".',
  },

  {
    id: 'case-06',
    number: 'CASE #06',
    title: 'The Botanical Greenhouse',
    difficulty: 'medium',
    format: 'timeline',
    estimatedTime: '6 min',
    summary:
      'A prized blue orchid cutting was snipped from Glasshouse B between 6:00 AM and 7:30 AM. Reconstruct the early-morning sequence to identify the culprit.',
    suspects: [
      {
        id: 's1',
        name: 'Lina Sato',
        role: 'Head Botanist',
        statement: 'I watered Glasshouse A at 6:15 AM and never unlocked Glasshouse B until my 7:30 AM round.',
        info: 'Wears brass-trimmed shears on her belt.',
        motive: 'Rumoured to be leaving for a rival conservatory.',
        portrait: { skin: '#eed0b4', hair: '#1d1612', hairStyle: 'bob', outfit: '#245e5e', glasses: true, hat: null, accessory: 'apron' },
      },
      {
        id: 's2',
        name: 'Gavin Reid',
        role: 'Delivery Driver',
        statement: 'I unloaded peat moss at the loading bay from 6:30 AM to 6:50 AM and left right after.',
        info: 'Wears heavy rubber boots with zig-zag treads.',
        motive: 'Was overheard asking how much rare orchids sell for.',
        portrait: { skin: '#e4be9c', hair: '#6a482f', hairStyle: 'short', outfit: '#6a523e', glasses: false, hat: 'cap', accessory: 'badge' },
      },
      {
        id: 's3',
        name: 'Ananya Rao',
        role: 'Graduate Fellow',
        statement: 'I photographed the ferns inside Glasshouse B at 6:20 AM. The blue orchid was completely intact then.',
        info: 'Uses a compact mirrorless camera with a green strap.',
        motive: 'Her own orchid experiment failed last month.',
        portrait: { skin: '#c48f65', hair: '#1d1612', hairStyle: 'long', outfit: '#7d2c36', glasses: false, hat: null, accessory: 'scarf' },
      },
      {
        id: 's4',
        name: 'Tomas Novak',
        role: 'Boiler Engineer',
        statement: 'I checked the steam valve behind Glasshouse B at 7:05 AM and saw a wet puddle by the door.',
        info: 'Carries a grease-stained wrench and pocket notebook.',
        motive: 'Angry about cut maintenance hours.',
        portrait: { skin: '#ecd0b8', hair: '#3b2c22', hairStyle: 'short', outfit: '#8c6b2f', glasses: true, hat: null, accessory: 'tie' },
      },
    ],
    clues: [
      {
        id: 'c1',
        title: 'Timestamped Fern Photo',
        type: 'photo',
        location: 'Ananya’s camera card',
        summary: 'Photo taken inside Glasshouse B at 6:22 AM.',
        hiddenDetail: 'In the blurred background, the blue orchid is clearly intact with all four buds untouched.',
        isKey: true,
      },
      {
        id: 'c2',
        title: 'Peat Moss Trail',
        type: 'footprint',
        location: 'Glasshouse B aisle',
        summary: 'Damp zig-zag boot prints leading to the orchid bench.',
        hiddenDetail: 'Mixed with fresh brown peat moss — unloaded exclusively at the loading bay at 6:30 AM.',
        isKey: true,
      },
      {
        id: 'c3',
        title: 'Automatic Mist Timer',
        type: 'clock',
        location: 'Overhead pipe',
        summary: 'Sprinklers mist every aisle automatically.',
        hiddenDetail: 'Sprayed at 6:45 AM; fresh mist droplets sit ON TOP of the dry peat prints, proving the boots crossed the aisle between 6:30 AM and 6:45 AM.',
        isKey: true,
      },
      {
        id: 'c4',
        title: 'Gate Barrier Log',
        type: 'document',
        location: 'Main entrance',
        summary: 'Vehicle plate camera log.',
        hiddenDetail: 'Gavin’s van entered at 6:28 AM and exited at 6:52 AM — matching the exact window.',
        isKey: false,
      },
      {
        id: 'c5',
        title: 'Watering Gauge — House A',
        type: 'document',
        location: 'Glasshouse A valve',
        summary: 'Flow meter reading.',
        hiddenDetail: 'Confirms continuous watering in House A from 6:12 AM to 6:55 AM by Lina.',
        isKey: false,
      },
      {
        id: 'c6',
        title: 'Boiler Check Sheet',
        type: 'document',
        location: 'Engine wall',
        summary: 'Steam gauge log signed by Tomas.',
        hiddenDetail: 'Records 7:05 AM reading in the outdoor boiler annex, after the 6:45 AM mist cycle.',
        isKey: false,
      },
    ],
    timeline: [
      { id: 't1', label: 'Ananya photographs the ferns; blue orchid is still intact.', timeLabel: '6:22 AM', order: 1 },
      { id: 't2', label: 'Zig-zag peat-moss prints appear beside the orchid bench.', timeLabel: '6:35 AM', order: 2 },
      { id: 't3', label: 'Overhead mist cycle coats the stamped prints with droplets.', timeLabel: '6:45 AM', order: 3 },
      { id: 't4', label: 'Tomas signs the boiler check sheet and spots the puddle.', timeLabel: '7:05 AM', order: 4 },
    ],
    connectionPairs: [['c2', 'c3'], ['c1', 'c2']],
    contradiction: null,
    keyEvidenceIds: ['c1', 'c2', 'c3'],
    culpritId: 's2',
    hints: [
      'Use the fern photo (6:22 AM) and mist cycle (6:45 AM) to bracket the exact theft window.',
      'Check which suspect worked with peat moss and zig-zag rubber boots during 6:28–6:52 AM.',
      'Mist droplets landed on top of the peat-moss prints, placing Gavin Reid inside Glasshouse B before 6:45 AM.',
    ],
    reasoningOptions: [
      {
        id: 'r1',
        text: 'Tomas reported the puddle at 7:05 AM, proving he entered Glasshouse B to snip the orchid.',
        isCorrect: false,
      },
      {
        id: 'r2',
        text: 'The orchid was intact at 6:22 AM, mist coated the zig-zag peat prints at 6:45 AM, and only Gavin unloaded peat moss in zig-zag boots between 6:28 and 6:52 AM.',
        isCorrect: true,
      },
      {
        id: 'r3',
        text: 'Ananya was inside Glasshouse B earliest, so she must have cut the orchid before taking her photo.',
        isCorrect: false,
      },
    ],
    solutionSummary:
      'Ananya’s 6:22 AM photo proves the orchid was safe before Gavin arrived. Mist droplets landed on top of the peat-moss zig-zag boot prints at 6:45 AM, isolating the theft to 6:30–6:45 AM — right when Gavin Reid was unloading peat moss.',
  },

  {
    id: 'case-07',
    number: 'CASE #07',
    title: 'The Bake-Off Sabotage',
    difficulty: 'medium',
    format: 'comparison',
    estimatedTime: '6 min',
    summary:
      'During the finals of the Riverside Bake-Off, the leader’s sugar canister was swapped with salt! Compare the physical traces from the prep bench to catch the saboteur.',
    suspects: [
      {
        id: 's1',
        name: 'Marco Bellini',
        role: 'Pastry Chef',
        statement: 'I stayed at Station 1 tempering chocolate from 10:00 AM until the timer rang.',
        info: 'Wears cinnamon-scented hand cream and a white neckerchief.',
        motive: 'Placed second behind the leader in last year’s semi-final.',
        portrait: { skin: '#e8c2a0', hair: '#2c1e16', hairStyle: 'wavy', outfit: '#ffffff', glasses: false, hat: 'chef', accessory: 'scarf' },
      },
      {
        id: 's2',
        name: 'Zoe Mercer',
        role: 'Food Blogger',
        statement: 'I only stood in the press rope taking photos of finished tarts.',
        info: 'Carries a pastel notebook dusted with nothing but graphite.',
        motive: 'Rumoured to enjoy dramatic festival stories.',
        portrait: { skin: '#efd4bc', hair: '#7c4828', hairStyle: 'long', outfit: '#245e5e', glasses: true, hat: null, accessory: 'badge' },
      },
      {
        id: 's3',
        name: 'Devika Sen',
        role: 'Baker — Station 3',
        statement: 'I stepped over to grab vanilla extract once, but never opened any canister at Station 2.',
        info: 'Uses star-anise glaze and blue linen oven mitts.',
        motive: 'Needs the ₹25,000 prize to expand her neighborhood bakery.',
        portrait: { skin: '#c48f65', hair: '#1d1612', hairStyle: 'bun', outfit: '#7d2c36', glasses: false, hat: null, accessory: 'apron' },
      },
      {
        id: 's4',
        name: 'Owen Grant',
        role: 'Pantry Steward',
        statement: 'I labeled every canister at 9:00 AM sharp and left the tent before contestants entered.',
        info: 'Has a neat green permanent marker tucked behind his ear.',
        motive: 'No stake in the contest outcome.',
        portrait: { skin: '#e4be9c', hair: '#5d4a3a', hairStyle: 'short', outfit: '#6a523e', glasses: true, hat: null, accessory: 'apron' },
      },
    ],
    clues: [
      {
        id: 'c1',
        title: 'Swapped Canister Lid',
        type: 'cup',
        location: 'Station 2 bench',
        summary: 'Steel lid of the sugar jar holding fine salt.',
        hiddenDetail: 'Carries a sticky amber glaze smear smelling strongly of star anise — not chocolate.',
        isKey: true,
      },
      {
        id: 'c2',
        title: 'Blue Cotton Fibre',
        type: 'fabric',
        location: 'Station 2 latch',
        summary: 'Short blue thread caught on the jar’s metal clasp.',
        hiddenDetail: 'Weave matches blue linen oven mitts rather than smooth press attire or cotton neckerchief.',
        isKey: true,
      },
      {
        id: 'c3',
        title: 'Pantry Label Sample',
        type: 'document',
        location: 'Storage shelf',
        summary: 'Original printed sugar label.',
        hiddenDetail: 'Initialed at 9:00 AM in green permanent marker and taped shut cleanly — opened only during baking.',
        isKey: false,
      },
      {
        id: 'c4',
        title: 'Broadcast Camera Clip',
        type: 'photo',
        location: 'Overhead rig',
        summary: 'Still frame of Station 1 at 10:15 AM.',
        hiddenDetail: 'Shows Marco working steadily with molten chocolate while Station 2’s lid sits ajar beside a blue mitt.',
        isKey: true,
      },
      {
        id: 'c5',
        title: 'Press Barrier Pass',
        type: 'document',
        location: 'Security table',
        summary: 'Entry log for bloggers.',
        hiddenDetail: 'Confirms Zoe remained behind the stanchion rope with the camera crew throughout prep.',
        isKey: false,
      },
      {
        id: 'c6',
        title: 'Chocolate Bowl Residue',
        type: 'tool',
        location: 'Station 1',
        summary: 'Residue check on Marco’s whisk.',
        hiddenDetail: 'Contains pure dark cocoa and cinnamon oil — zero star anise or coarse salt.',
        isKey: false,
      },
    ],
    comparisonPair: ['c1', 'c2'],
    connectionPairs: [['c1', 'c2'], ['c2', 'c4']],
    contradiction: null,
    keyEvidenceIds: ['c1', 'c2', 'c4'],
    culpritId: 's3',
    hints: [
      'Compare the Swapped Canister Lid against Marco’s Chocolate Bowl Residue first.',
      'Look closely at both the scent (star anise) and the fabric (blue linen oven mitt) on the clasp.',
      'The overhead camera frame confirms a blue mitt beside Station 2 while Marco stayed at Station 1 — pointing to Devika Sen.',
    ],
    reasoningOptions: [
      {
        id: 'r1',
        text: 'Marco was the runner-up last year, so motive alone outweighs the physical star-anise and blue-mitt evidence.',
        isCorrect: false,
      },
      {
        id: 'r2',
        text: 'Star-anise glaze on the lid, a blue linen mitt fibre on the clasp, and the overhead still all tie directly to Devika Sen.',
        isCorrect: true,
      },
      {
        id: 'r3',
        text: 'Owen labeled the canisters in green marker, so he must have filled the sugar jar with salt at 9:00 AM.',
        isCorrect: false,
      },
    ],
    solutionSummary:
      'Marco’s cocoa-only whisk and Zoe’s press pass clear both of them. The star-anise glaze smear, blue linen oven-mitt thread, and overhead still frame point straight to Devika Sen.',
  },

  {
    id: 'case-08',
    number: 'CASE #08',
    title: 'The Observatory Log',
    difficulty: 'medium',
    format: 'contradiction',
    estimatedTime: '6 min',
    summary:
      'Someone altered last night’s comet coordinates in the Hilltop Observatory digital log, throwing off the university’s announcement. Spot the contradiction hidden in the night’s records.',
    suspects: [
      {
        id: 's1',
        name: 'Dr. Kenji Ito',
        role: 'Lead Astronomer',
        statement: 'I locked the dome at 1:10 AM after saving the final chart. My glasses were broken so I left the terminal unplugged.',
        info: 'Never drinks coffee after sunset.',
        motive: 'Was rushing to beat a rival paper to publication.',
        portrait: { skin: '#eed0b4', hair: '#2c2c30', hairStyle: 'short', outfit: '#245e5e', glasses: true, hat: null, accessory: 'tie' },
      },
      {
        id: 's2',
        name: 'Sofia Morales',
        role: 'Data Analyst',
        statement: 'I stayed in the downstairs office all night verifying light curves on Terminal B.',
        info: 'Types with bright yellow keycap stickers for shortcuts.',
        motive: 'Argued with Dr. Ito over who should be first author.',
        portrait: { skin: '#d8a47c', hair: '#231814', hairStyle: 'long', outfit: '#7d2c36', glasses: false, hat: null, accessory: 'scarf' },
      },
      {
        id: 's3',
        name: 'Gideon Shaw',
        role: 'Night Guard',
        statement: 'I patrolled the outer fence from 1:00 AM to 2:00 AM and heard the upstairs dome hatch click once.',
        info: 'Records patrol rounds with an NFC baton.',
        motive: 'No connection to the astronomy paper.',
        portrait: { skin: '#9a6845', hair: '#1d1612', hairStyle: 'short', outfit: '#4a4036', glasses: false, hat: 'cap', accessory: 'badge' },
      },
      {
        id: 's4',
        name: 'Mina Al-Mansoor',
        role: 'Visiting Scholar',
        statement: 'I took the midnight shuttle back to the dorms before the comet peaked.',
        info: 'Keeps a red notebook for eyepiece notes.',
        motive: 'Wanted more time to run her own spectral analysis.',
        portrait: { skin: '#c9936a', hair: '#1e1612', hairStyle: 'bob', outfit: '#8c6b2f', glasses: true, hat: null, accessory: 'badge' },
      },
    ],
    clues: [
      {
        id: 'c1',
        title: 'Dome Terminal Timestamp',
        type: 'device',
        location: 'Upstairs dome',
        summary: 'System audit showing the coordinate edit.',
        hiddenDetail: 'File edited and saved at 1:34 AM directly on the upstairs dome console — using an active power cord.',
        isKey: true,
      },
      {
        id: 'c2',
        title: 'Yellow Sticker Corner',
        type: 'tool',
        location: 'Under Terminal A spacebar',
        summary: 'Tiny torn square of adhesive film.',
        hiddenDetail: 'Bright yellow matte vinyl matching Sofia’s shortcut keycap stickers from downstairs.',
        isKey: true,
      },
      {
        id: 'c3',
        title: 'Terminal B Idle Log',
        type: 'document',
        location: 'Downstairs office',
        summary: 'Automatic screensaver history.',
        hiddenDetail: 'Terminal B went completely idle from 1:21 AM to 1:47 AM — contradicting Sofia’s claim of working there all night.',
        isKey: true,
      },
      {
        id: 'c4',
        title: 'Shuttle Ticket Stub',
        type: 'ticket',
        location: 'Gate kiosk',
        summary: 'QR boarding record for the midnight bus.',
        hiddenDetail: 'Confirms Mina scanned onto the 12:05 AM dorm shuttle.',
        isKey: false,
      },
      {
        id: 'c5',
        title: 'NFC Guard Patrol Report',
        type: 'device',
        location: 'Security station',
        summary: 'Check-in times along the perimeter fence.',
        hiddenDetail: 'Logs Gideon scanning posts #1–#4 outdoors continuously between 1:05 AM and 1:58 AM.',
        isKey: false,
      },
      {
        id: 'c6',
        title: 'Optician Receipt',
        type: 'document',
        location: 'Dr. Ito’s coat pocket',
        summary: 'Late evening repair ticket.',
        hiddenDetail: 'Shows Dr. Ito checked out the dome at 1:10 AM and clocked his apartment lobby keypad at 1:26 AM.',
        isKey: false,
      },
    ],
    contradiction: {
      suspectId: 's2',
      clueId: 'c3',
      prompt: 'Which suspect’s alibi is directly disproved by the Terminal B Idle Log?',
      explanation: 'Sofia claimed she worked continuously downstairs on Terminal B, yet it went idle from 1:21 AM to 1:47 AM — covering the exact 1:34 AM edit upstairs.',
    },
    connectionPairs: [['c1', 'c3'], ['c2', 'c3']],
    timeline: null,
    keyEvidenceIds: ['c1', 'c2', 'c3'],
    culpritId: 's2',
    hints: [
      'Verify who was actually inside the building between 1:21 AM and 1:47 AM.',
      'Compare Sofia’s statement with the Terminal B Idle Log and the Yellow Sticker Corner.',
      'Terminal B sat idle during the 1:34 AM edit, and Sofia’s yellow shortcut sticker was found on the dome console.',
    ],
    reasoningOptions: [
      {
        id: 'r1',
        text: 'Dr. Ito locked the dome at 1:10 AM, so he must have edited the log before leaving.',
        isCorrect: false,
      },
      {
        id: 'r2',
        text: 'The edit occurred at 1:34 AM upstairs while Terminal B was idle (1:21–1:47 AM), and a yellow shortcut sticker matching Sofia’s set was found under the upstairs spacebar.',
        isCorrect: true,
      },
      {
        id: 'r3',
        text: 'Gideon heard the hatch click at 1:34 AM, proving he climbed up and changed the chart.',
        isCorrect: false,
      },
    ],
    solutionSummary:
      'Shuttle, NFC patrol, and lobby logs clear Mina, Gideon, and Dr. Ito. Terminal B’s idle window (1:21–1:47 AM) contradicts Sofia’s alibi, and her yellow vinyl sticker turned up under the upstairs dome keyboard.',
  },

  /* ========================================================================
     HARD CASES (4) — 5 Suspects, 8 Clues each, valid red herrings
     ======================================================================== */
  {
    id: 'case-09',
    number: 'CASE #09',
    title: 'The Clocktower Heist',
    difficulty: 'hard',
    format: 'deduction',
    estimatedTime: '8 min',
    summary:
      'An antique brass pocket watch vanished from Professor Finch’s locked study inside the Clocktower between 8:00 PM and 9:00 PM. Five visitors were inside the tower. Watch out for convincing red herrings!',
    suspects: [
      {
        id: 's1',
        name: 'Harriet Webb',
        role: 'Horologist',
        statement: 'I oiled the third-floor pendulum until 8:25 PM, then descended directly to the tea room.',
        info: 'Wears brass tweezers tucked into her vest pocket.',
        motive: 'Coveted the pocket watch for her private collection.',
        portrait: { skin: '#ecd0b8', hair: '#5f4734', hairStyle: 'bun', outfit: '#6a523e', glasses: true, hat: null, accessory: 'apron' },
      },
      {
        id: 's2',
        name: 'Nikhil Verma',
        role: 'Violinist',
        statement: 'I rehearsed softly in the basement vault from 8:00 PM to 8:45 PM so I wouldn’t disturb the study.',
        info: 'Always dusts his violin bow with golden rosin.',
        motive: 'Owes overdue studio rent.',
        portrait: { skin: '#c48f65', hair: '#1d1612', hairStyle: 'wavy', outfit: '#7d2c36', glasses: false, hat: null, accessory: 'tie' },
      },
      {
        id: 's3',
        name: 'Eleanor Pryce',
        role: 'Local Journalist',
        statement: 'I waited in the reception hall from 8:05 PM onward reading municipal archives.',
        info: 'Carries a burgundy fountain pen and press lanyard.',
        motive: 'Wanted an exclusive photo of the watch.',
        portrait: { skin: '#efd4bc', hair: '#2c1e16', hairStyle: 'bob', outfit: '#245e5e', glasses: true, hat: null, accessory: 'badge' },
      },
      {
        id: 's4',
        name: 'Isaac Osei',
        role: 'Apprentice Bell-Ringer',
        statement: 'I climbed to the belfry at 8:15 PM to inspect the chime rope and stayed until the 9:00 PM bell.',
        info: 'Hands frequently smell of hemp oil from the bell ropes.',
        motive: 'Was scolded by Finch for arriving late twice.',
        portrait: { skin: '#8e5a38', hair: '#1a120f', hairStyle: 'short', outfit: '#4a4036', glasses: false, hat: 'cap', accessory: 'scarf' },
      },
      {
        id: 's5',
        name: 'Celine Moreau',
        role: 'Manuscript Restorer',
        statement: 'I never left the ground-floor reading alcove between 8:00 PM and 9:00 PM. Ask the porter.',
        info: 'Keeps cedar-scented blotter paper in her folder.',
        motive: 'Finch threatened to revoke her restoration contract.',
        portrait: { skin: '#e8c4a6', hair: '#804c2c', hairStyle: 'long', outfit: '#8c6b2f', glasses: false, hat: null, accessory: 'scarf' },
      },
    ],
    clues: [
      {
        id: 'c1',
        title: 'Stopped Pocket-Watch Chain',
        type: 'clock',
        location: 'Study floor mat',
        summary: 'Broken clasp left on the Persian rug.',
        hiddenDetail: 'Snagged inside the link is a fine golden crystal of rosin — not clock oil or hemp fibre.',
        isKey: true,
      },
      {
        id: 'c2',
        title: 'Dumbwaiter Grease Track',
        type: 'tool',
        location: 'Study bookshelf panel',
        summary: 'Hidden hatch connecting the study to the basement vault.',
        hiddenDetail: 'Freshly pulled upward at 8:32 PM — bypassed the locked front hallway door entirely.',
        isKey: true,
      },
      {
        id: 'c3',
        title: 'Tea Room Waiter Slip',
        type: 'document',
        location: 'Ground floor counter',
        summary: 'Order chit stamped at 8:28 PM.',
        hiddenDetail: 'Harriet ordered chamomile tea at 8:28 PM and sat with two witnesses until 9:05 PM.',
        isKey: false,
      },
      {
        id: 'c4',
        title: 'Archive Reading Lamp Log',
        type: 'document',
        location: 'Reception hall',
        summary: 'Red herring: desk lamp switched on at 8:05 PM, clicked off briefly at 8:40 PM.',
        hiddenDetail: 'Note clarifies the bulb flickered during a voltage drop recorded tower-wide at 8:40 PM; Eleanor never left view of the hall clerk.',
        isKey: false,
      },
      {
        id: 'c5',
        title: 'Acoustic Pipe Recording',
        type: 'device',
        location: 'Clocktower maintenance box',
        summary: 'Ambient chime monitor tracks sound across floors.',
        hiddenDetail: 'Violin notes in the basement suddenly stopped at 8:28 PM and resumed at 8:38 PM — exact window of the dumbwaiter trip.',
        isKey: true,
      },
      {
        id: 'c6',
        title: 'Belfry Rope Inspection Tag',
        type: 'document',
        location: 'Top landing',
        summary: 'Signed chalk mark for rope tension.',
        hiddenDetail: 'Isaac marked the bell beam at 8:20 PM, 8:35 PM, and 8:50 PM — 5 flights above the study.',
        isKey: false,
      },
      {
        id: 'c7',
        title: 'Porter’s Door Log',
        type: 'document',
        location: 'Ground alcove',
        summary: 'Handwritten observation sheet.',
        hiddenDetail: 'Confirms Celine stayed seated in the alcove sorting pages from 7:55 PM until 9:02 PM.',
        isKey: false,
      },
      {
        id: 'c8',
        title: 'Brass Tweezers Case',
        type: 'tool',
        location: 'Third floor landing',
        summary: 'Red herring: Harriet dropped her open tweezers kit outside the clock room.',
        hiddenDetail: 'Dust layer shows the kit rested there untouched; tweezers hold only grey clock grease, zero gold rosin.',
        isKey: false,
      },
    ],
    timeline: [
      { id: 't1', label: 'Harriet finishes oiling the pendulum and heads to tea.', timeLabel: '8:25 PM', order: 1 },
      { id: 't2', label: 'Violin music stops abruptly in the basement vault.', timeLabel: '8:28 PM', order: 2 },
      { id: 't3', label: 'Hidden dumbwaiter hatch opens into the locked study.', timeLabel: '8:32 PM', order: 3 },
      { id: 't4', label: 'Violin music resumes down in the basement vault.', timeLabel: '8:38 PM', order: 4 },
    ],
    connectionPairs: [['c1', 'c5'], ['c2', 'c5']],
    contradiction: {
      suspectId: 's2',
      clueId: 'c5',
      prompt: 'Which clue exposes the 10-minute gap in Nikhil’s basement alibi?',
      explanation: 'The acoustic monitor records Nikhil’s violin falling silent from 8:28 PM to 8:38 PM — matching the exact 8:32 PM dumbwaiter entry.',
    },
    keyEvidenceIds: ['c1', 'c2', 'c5'],
    culpritId: 's2',
    hints: [
      'Don’t get distracted by Harriet’s dropped tweezers or the lamp flicker — verify each red herring’s hidden detail.',
      'Investigate how someone entered a LOCKED study without touching the hallway door (Dumbwaiter Grease Track).',
      'The 8:28–8:38 PM silence in the acoustic monitor plus golden rosin on the snapped chain point to Nikhil Verma.',
    ],
    reasoningOptions: [
      {
        id: 'r1',
        text: 'Harriet’s dropped tweezers prove she broke into the study at 8:32 PM before ordering tea.',
        isCorrect: false,
      },
      {
        id: 'r2',
        text: 'Nikhil bypassed the locked door via the dumbwaiter from the basement at 8:32 PM during the 8:28–8:38 PM gap in his violin playing, leaving golden bow rosin on the broken chain.',
        isCorrect: true,
      },
      {
        id: 'r3',
        text: 'Eleanor turned off her reading lamp at 8:40 PM to sneak upstairs unnoticed.',
        isCorrect: false,
      },
    ],
    solutionSummary:
      'Every red herring clears cleanly upon inspection: Harriet was at tea by 8:28 PM, the lamp flicker was a tower-wide voltage drop, and Isaac & Celine are accounted for. Only Nikhil had basement access to the dumbwaiter, a silent gap from 8:28–8:38 PM, and golden rosin snagged on the watch chain.',
  },

  {
    id: 'case-10',
    number: 'CASE #10',
    title: 'The Conservatory Manuscript',
    difficulty: 'hard',
    format: 'connection',
    estimatedTime: '8 min',
    summary:
      'An unpublished final movement of the founder’s symphony disappeared from the recital vault before the gala rehearsal. Five musicians hold pieces of the puzzle.',
    suspects: [
      {
        id: 's1',
        name: 'Beatrice Holm',
        role: 'First Cellist',
        statement: 'I practiced scales inside Studio C from 3:00 PM to 4:15 PM and drank only warm honey water.',
        info: 'Wears tortoiseshell glasses and uses dark cello endpin plugs.',
        motive: 'Disagreed with the conductor’s choice of soloist.',
        portrait: { skin: '#eed0b4', hair: '#3b2c22', hairStyle: 'bun', outfit: '#245e5e', glasses: true, hat: null, accessory: 'scarf' },
      },
      {
        id: 's2',
        name: 'Arjun Kapoor',
        role: 'Music Librarian',
        statement: 'I cataloged choral folders inside the basement stacks from 3:10 PM until the theft alarm sounded.',
        info: 'Stamps every folder with teal library ink.',
        motive: 'Believes his curatorial work goes uncredited.',
        portrait: { skin: '#c48f65', hair: '#1d1612', hairStyle: 'short', outfit: '#6a523e', glasses: true, hat: null, accessory: 'badge' },
      },
      {
        id: 's3',
        name: 'Tessa Lind',
        role: 'Flute Soloist',
        statement: 'I stepped onto the roof terrace at 3:25 PM to rehearse breathwork and spoke with the gardener.',
        info: 'Uses a silver polish cloth kept in her pocket.',
        motive: 'Her solo part was trimmed in the new movement.',
        portrait: { skin: '#f0d6be', hair: '#a06a38', hairStyle: 'long', outfit: '#7d2c36', glasses: false, hat: null, accessory: 'scarf' },
      },
      {
        id: 's4',
        name: 'Mateo Cruz',
        role: 'Piano Tuner',
        statement: 'I tuned the grand piano on the main stage continuously from 2:45 PM to 4:00 PM.',
        info: 'Wears soft felt pads inside his toolkit to mute strings.',
        motive: 'Was refused a contract renewal for next season.',
        portrait: { skin: '#d8a47c', hair: '#211814', hairStyle: 'wavy', outfit: '#4a4036', glasses: false, hat: null, accessory: 'apron' },
      },
      {
        id: 's5',
        name: 'Chloe Martin',
        role: 'Choir Conductor',
        statement: 'I never touched the recital vault door. I waited in the green room editing seating charts.',
        info: 'Marks scores with a double-ended red/blue pencil.',
        motive: 'Wanted her choir’s piece to headline the gala instead.',
        portrait: { skin: '#e8c4a6', hair: '#5a3a26', hairStyle: 'bob', outfit: '#8c6b2f', glasses: true, hat: null, accessory: 'tie' },
      },
    ],
    clues: [
      {
        id: 'c1',
        title: 'Smudged Vault Keypad',
        type: 'device',
        location: 'Recital vault door',
        summary: 'Fine coloured dust pressed onto keys 4–1–9–2.',
        hiddenDetail: 'Waxy red-and-blue pencil pigment transferred from fingertips holding a freshly sharpened conductor’s pencil.',
        isKey: true,
      },
      {
        id: 'c2',
        title: 'Snapped Lead Tip',
        type: 'tool',
        location: 'Vault interior threshold',
        summary: 'Tiny broken tip resting just inside the steel sill.',
        hiddenDetail: 'Thick double-ended crimson lead — used only by conductors marking dynamic cues.',
        isKey: true,
      },
      {
        id: 'c3',
        title: 'Green Room Sign-Out Sheet',
        type: 'document',
        location: 'Reception table',
        summary: 'Red herring: Chloe scribbled "3:00–4:10" beside her name.',
        hiddenDetail: 'Security badge swipe shows Chloe actually left the green room at 3:41 PM and re-entered at 3:52 PM.',
        isKey: true,
      },
      {
        id: 'c4',
        title: 'Studio C Sound Meter',
        type: 'device',
        location: 'Corridor monitor',
        summary: 'Continuous decibel chart.',
        hiddenDetail: 'Steady low-register cello scales from 3:02 PM through 4:14 PM without interruption.',
        isKey: false,
      },
      {
        id: 'c5',
        title: 'Roof Gardener Note',
        type: 'document',
        location: 'Terrace shed',
        summary: 'Signed weather log.',
        hiddenDetail: 'Mentions chatting with Tessa on the terrace about hydrangeas from 3:25 PM to 4:05 PM.',
        isKey: false,
      },
      {
        id: 'c6',
        title: 'Main Stage Tuning App',
        type: 'device',
        location: 'Mateo’s tablet',
        summary: 'Red herring: app paused briefly at 3:38 PM.',
        hiddenDetail: 'Log shows stagehands recorded a microphone check at 3:38 PM, forcing Mateo to pause right beside the piano bench.',
        isKey: false,
      },
      {
        id: 'c7',
        title: 'Basement Ink Stamp Log',
        type: 'document',
        location: 'Archive desk',
        summary: 'Stacks checkout stamps.',
        hiddenDetail: 'Arjun stamped 18 consecutive folders timed evenly between 3:12 PM and 4:02 PM.',
        isKey: false,
      },
      {
        id: 'c8',
        title: 'Dropped Felt Strip',
        type: 'fabric',
        location: 'Main corridor',
        summary: 'Red herring: grey piano felt near the vault hallway.',
        hiddenDetail: 'Dry and flat — fallen earlier at 2:40 PM when Mateo wheeled his toolkit past the corridor toward the stage.',
        isKey: false,
      },
    ],
    connectionPairs: [['c1', 'c2'], ['c2', 'c3']],
    contradiction: {
      suspectId: 's5',
      clueId: 'c3',
      prompt: 'Which clue catches a suspect lying about never leaving the green room?',
      explanation: 'Chloe wrote "3:00–4:10" on the sheet, yet her security badge shows she exited the green room at 3:41 PM and returned at 3:52 PM.',
    },
    timeline: null,
    keyEvidenceIds: ['c1', 'c2', 'c3'],
    culpritId: 's5',
    hints: [
      'Rule out Beatrice, Tessa, Arjun, and Mateo by checking the hidden details of the app pause and dropped felt strip.',
      'Connect the waxy pigment on the keypad with the broken crimson pencil tip inside the vault.',
      'Check the Green Room Sign-Out Sheet against the hidden badge swipe (3:41–3:52 PM) — it exposes Chloe Martin.',
    ],
    reasoningOptions: [
      {
        id: 'r1',
        text: 'Mateo paused his tuning app at 3:38 PM and dropped felt near the hall, making him the thief.',
        isCorrect: false,
      },
      {
        id: 'r2',
        text: 'Chloe’s badge proves she left the green room from 3:41–3:52 PM, and both red-blue pigment on the keypad and a snapped crimson conductor’s lead tip inside the vault tie her to the missing score.',
        isCorrect: true,
      },
      {
        id: 'r3',
        text: 'Arjun had basement ink and curatorial motive, so he took the manuscript without leaving a trace.',
        isCorrect: false,
      },
    ],
    solutionSummary:
      'Every other suspect is cleared by logs or witness accounts — Mateo’s pause was a stagehand mic check and the felt dropped at 2:40 PM. Chloe’s badge swipe contradicts her green room alibi, and her double-ended red/blue pencil left marks on both the keypad and vault threshold.',
  },

  {
    id: 'case-11',
    number: 'CASE #11',
    title: 'The Harbor Ledger',
    difficulty: 'hard',
    format: 'comparison',
    estimatedTime: '9 min',
    summary:
      'A crate of precision compasses vanished from Pier 7 while a forged invoice disguised the weight gap. Five dock staff signed paperwork that night. Compare every detail to find the forger.',
    suspects: [
      {
        id: 's1',
        name: 'Ramesh Iyer',
        role: 'Crane Operator',
        statement: 'I locked Cab #2 at 9:15 PM and drank ginger tea at the canteen until 10:00 PM.',
        info: 'Wears yellow high-vis cuffs smudged with hydraulic oil.',
        motive: 'Complained about unpaid night-shift bonus.',
        portrait: { skin: '#b98258', hair: '#1e1612', hairStyle: 'short', outfit: '#8c6b2f', glasses: false, hat: 'cap', accessory: 'badge' },
      },
      {
        id: 's2',
        name: 'Freya Nyman',
        role: 'Customs Clerk',
        statement: 'I approved the manifest at 8:50 PM using my round blue stamp and left the booth untouched.',
        info: 'Strictly uses archival blue ink and serif rubber stamps.',
        motive: 'Financial trouble hinted by unpaid dock fees.',
        portrait: { skin: '#f0d6be', hair: '#9a6838', hairStyle: 'bob', outfit: '#245e5e', glasses: true, hat: null, accessory: 'tie' },
      },
      {
        id: 's3',
        name: 'Darius Cole',
        role: 'Forklift Driver',
        statement: 'I moved timber pallets on Pier 4 all evening — never went near Pier 7.',
        info: 'Leaves cedar sawdust on his heavy canvas gloves.',
        motive: 'Friends with a local marine scrap buyer.',
        portrait: { skin: '#8e5a38', hair: '#1a120f', hairStyle: 'short', outfit: '#6a523e', glasses: false, hat: null, accessory: 'apron' },
      },
      {
        id: 's4',
        name: 'Yuki Tanaka',
        role: 'Quality Inspector',
        statement: 'I verified Crate #19 at 9:05 PM, resealed it with copper wire, and handed the clipboard to security.',
        info: 'Carries copper seal wire and a mechanical stopwatch.',
        motive: 'Previously warned for a misplaced shipment tag.',
        portrait: { skin: '#eed0b4', hair: '#1d1612', hairStyle: 'long', outfit: '#7d2c36', glasses: true, hat: null, accessory: 'badge' },
      },
      {
        id: 's5',
        name: 'Sander Bakker',
        role: 'Manifest Runner',
        statement: 'I biked invoices between Pier 7 and the main office until 9:30 PM, then clocked out.',
        info: 'Wears green wax-coated rain mittens.',
        motive: 'Recently requested transfer to a different port.',
        portrait: { skin: '#e8c4a6', hair: '#5d4a3a', hairStyle: 'wavy', outfit: '#4a4036', glasses: false, hat: 'cap', accessory: 'scarf' },
      },
    ],
    clues: [
      {
        id: 'c1',
        title: 'Altered Carbon Copy',
        type: 'document',
        location: 'Pier 7 tray',
        summary: 'Bottom sheet of the triplicate invoice.',
        hiddenDetail: 'Weight "140 kg" was changed to "110 kg" in crisp blue archival ink AFTER Yuki’s 9:05 PM inspection stamp.',
        isKey: true,
      },
      {
        id: 'c2',
        title: 'Forged Approval Seal',
        type: 'document',
        location: 'Gate dispatch copy',
        summary: 'Round stamp showing release time 9:22 PM.',
        hiddenDetail: 'Same slightly chipped serif letter "S" seen only on Freya’s desk stamp — not a hand-drawn forgery.',
        isKey: true,
      },
      {
        id: 'c3',
        title: 'Canteen CCTV Frame',
        type: 'photo',
        location: 'South canteen',
        summary: 'Red herring: blurry timestamp shows someone in high-vis leaving at 9:18 PM.',
        hiddenDetail: 'Higher-zoom frame shows it is the Pier 3 tugboat mate; Ramesh sits by the window continuously from 9:16 to 9:58 PM.',
        isKey: false,
      },
      {
        id: 'c4',
        title: 'Copper Wire Clipping',
        type: 'tool',
        location: 'Crate #19',
        summary: 'Red herring: snapped copper seal lies beside the pallet.',
        hiddenDetail: 'Crimped edges match Yuki’s 9:05 PM photo — meaning the crate was reopened strictly AFTER 9:05 PM.',
        isKey: true,
      },
      {
        id: 'c5',
        title: 'Pier 4 Weighbridge Log',
        type: 'document',
        location: 'Timber yard',
        summary: 'Automatic pallet sensor.',
        hiddenDetail: 'Darius logged 11 consecutive timber pallet drops on Pier 4 between 8:50 PM and 9:50 PM.',
        isKey: false,
      },
      {
        id: 'c6',
        title: 'Office Timeclock Card',
        type: 'clock',
        location: 'Main gate',
        summary: 'Punch record for Sander.',
        hiddenDetail: 'Punched out at 9:31 PM after waiting 12 minutes in line with the harbour supervisor.',
        isKey: false,
      },
      {
        id: 'c7',
        title: 'Security Hand-off Sheet',
        type: 'document',
        location: 'Guard booth',
        summary: 'Inspection clipboard timeline.',
        hiddenDetail: 'Confirms Yuki turned in her clipboard and inspection seals at 9:08 PM sharp.',
        isKey: false,
      },
      {
        id: 'c8',
        title: 'Wax Smudge on Envelope',
        type: 'fabric',
        location: 'Office mail slot',
        summary: 'Red herring: tiny fleck of green wax.',
        hiddenDetail: 'Rested on the outer envelope delivered at 8:30 PM — unrelated to the 9:22 PM release copy.',
        isKey: false,
      },
    ],
    comparisonPair: ['c1', 'c2'],
    connectionPairs: [['c1', 'c2'], ['c1', 'c4']],
    contradiction: null,
    keyEvidenceIds: ['c1', 'c2', 'c4'],
    culpritId: 's2',
    hints: [
      'Compare the Altered Carbon Copy with the Forged Approval Seal side-by-side.',
      'Check the hidden details on the Copper Wire Clipping (after 9:05 PM) and the Canteen CCTV Frame.',
      'The chipped serif "S" stamp at 9:22 PM and archival blue ink alteration belong exclusively to Freya Nyman.',
    ],
    reasoningOptions: [
      {
        id: 'r1',
        text: 'Yuki’s copper seal wire snapped, which proves she left the crate empty at 9:05 PM.',
        isCorrect: false,
      },
      {
        id: 'r2',
        text: 'Crate #19 was reopened after 9:05 PM, the weight was altered in archival blue ink, and the 9:22 PM release bears the chipped serif "S" unique to Freya Nyman’s stamp.',
        isCorrect: true,
      },
      {
        id: 'r3',
        text: 'Sander left green wax on the envelope and biked the manifests, so he forged Freya’s stamp.',
        isCorrect: false,
      },
    ],
    solutionSummary:
      'CCTV zooms clear Ramesh; weighbridge, timeclock, and security hand-offs clear Darius, Sander, and Yuki. The crate was resealed after 9:05 PM, altered in archival blue ink, and cleared at 9:22 PM using Freya Nyman’s uniquely chipped serif stamp.',
  },

  {
    id: 'case-12',
    number: 'CASE #12',
    title: 'The Archive Key',
    difficulty: 'hard',
    format: 'deduction',
    estimatedTime: '9 min',
    summary:
      'A duplicate skeleton key was used to swap the museum’s original founder blueprint with a clever copy between 5:00 PM and 6:00 PM. Five specialists had access to the blueprint room.',
    suspects: [
      {
        id: 's1',
        name: 'Alistair Finch',
        role: 'Curator',
        statement: 'I reviewed insurance files in my upstairs office from 4:50 PM until closing at 6:00 PM.',
        info: 'Wears brass cufflinks shaped like compass roses.',
        motive: 'Museum board questioned his budget deficit.',
        portrait: { skin: '#ecd0b8', hair: '#9a9a9e', hairStyle: 'short', outfit: '#4a4036', glasses: true, hat: null, accessory: 'tie' },
      },
      {
        id: 's2',
        name: 'Kiran Deshmukh',
        role: 'Paper Conservator',
        statement: 'I was humidifying map rolls in Room 2B from 5:00 PM to 5:45 PM with the door latched.',
        info: 'Uses rice-starch paste and fine Japanese brush tips.',
        motive: 'Could sell an authentic blueprint to pay off debts.',
        portrait: { skin: '#c48f65', hair: '#1d1612', hairStyle: 'short', outfit: '#245e5e', glasses: false, hat: null, accessory: 'apron' },
      },
      {
        id: 's3',
        name: 'Maya Lindstrom',
        role: 'Security Engineer',
        statement: 'I tested the motion sensors on the north wing from 5:10 PM to 5:50 PM and logged each ping.',
        info: 'Carries an insulated screwdriver and silicone putty.',
        motive: 'Wanted to prove her older locks needed replacing.',
        portrait: { skin: '#f0d6be', hair: '#a06a38', hairStyle: 'bob', outfit: '#7d2c36', glasses: true, hat: null, accessory: 'badge' },
      },
      {
        id: 's4',
        name: 'Tariq Mansoor',
        role: 'Model Maker',
        statement: 'I carved foam terrain pieces in the basement workshop the whole hour with sawdust everywhere.',
        info: 'Uses bright orange hobby blades and PVA glue.',
        motive: 'Was denied credit in the upcoming exhibition brochure.',
        portrait: { skin: '#b98258', hair: '#1e1612', hairStyle: 'wavy', outfit: '#6a523e', glasses: false, hat: 'cap', accessory: 'apron' },
      },
      {
        id: 's5',
        name: 'Nora Halvorsen',
        role: 'Exhibition Designer',
        statement: 'I measured glass display cases on the mezzanine floor from 5:05 PM to 5:55 PM.',
        info: 'Carries a steel tape measure and slate-grey chalk.',
        motive: 'Wanted a private replica for her portfolio.',
        portrait: { skin: '#e8c4a6', hair: '#3b2c22', hairStyle: 'long', outfit: '#8c6b2f', glasses: false, hat: null, accessory: 'scarf' },
      },
    ],
    clues: [
      {
        id: 'c1',
        title: 'Keyhole Putty Residue',
        type: 'tool',
        location: 'Blueprint vault lock',
        summary: 'Tiny translucent flake pressed into the brass ward.',
        hiddenDetail: 'Silicone impression putty — used to copy teeth on a skeleton key, completely distinct from rice paste or PVA glue.',
        isKey: true,
      },
      {
        id: 'c2',
        title: 'Suppressed Motion Sensor',
        type: 'device',
        location: 'Archive hallway',
        summary: 'Diagnostic file on the building panel.',
        hiddenDetail: 'Sensor #12 was manually muted in software for exactly 6 minutes — from 5:28 PM to 5:34 PM — using an engineer’s test key.',
        isKey: true,
      },
      {
        id: 'c3',
        title: 'Museum Phone PBX Log',
        type: 'document',
        location: 'Upstairs office',
        summary: 'Red herring: curator’s phone paused between 5:20 and 5:40 PM.',
        hiddenDetail: 'Logs confirm Alistair joined an active insurance conference call on speakerphone from 5:15 PM to 5:52 PM with three board members.',
        isKey: false,
      },
      {
        id: 'c4',
        title: 'Room 2B Humidity Chart',
        type: 'document',
        location: 'Conservation lab',
        summary: 'Automatic room sensor printout.',
        hiddenDetail: 'Door never opened between 5:00 PM and 5:46 PM; humidity held flat at 64%.',
        isKey: false,
      },
      {
        id: 'c5',
        title: 'North Wing Diagnostic Card',
        type: 'device',
        location: 'Maya’s bench',
        summary: 'Manual log claiming continuous North Wing tests.',
        hiddenDetail: 'Timestamps jump from 5:24 PM straight to 5:37 PM — contradicting her statement of uninterrupted testing and covering the 5:28–5:34 PM mute.',
        isKey: true,
      },
      {
        id: 'c6',
        title: 'Basement Sawdust Sweep',
        type: 'photo',
        location: 'Workshop doorway',
        summary: 'Auto-timed security sweep frame.',
        hiddenDetail: 'Captures Tariq carving foam blocks at 5:30 PM — right during the archive sensor mute.',
        isKey: false,
      },
      {
        id: 'c7',
        title: 'Mezzanine Sketchpad',
        type: 'document',
        location: 'Glass gallery',
        summary: 'Red herring: slate-grey chalk smudged across the blueprint room door handle.',
        hiddenDetail: 'Maintenance sheet shows Nora measured the outer archive door frame at 3:10 PM that afternoon with curator permission.',
        isKey: false,
      },
      {
        id: 'c8',
        title: 'Swapped Blueprint Corner',
        type: 'document',
        location: 'Drawer #4',
        summary: 'Inspection note on the replacement sheet.',
        hiddenDetail: 'Copy is held flat with translucent archival tape rather than rice-starch paste — ruling out the paper conservator.',
        isKey: false,
      },
    ],
    timeline: [
      { id: 't1', label: 'Nora measures the outer doorway frame with permission.', timeLabel: '3:10 PM', order: 1 },
      { id: 't2', label: 'North Wing diagnostic log stops recording.', timeLabel: '5:24 PM', order: 2 },
      { id: 't3', label: 'Archive Sensor #12 is muted by an engineer’s test key.', timeLabel: '5:28 PM', order: 3 },
      { id: 't4', label: 'Sensor #12 reactivates and North Wing testing resumes.', timeLabel: '5:34 PM', order: 4 },
    ],
    connectionPairs: [['c1', 'c2'], ['c2', 'c5']],
    contradiction: {
      suspectId: 's3',
      clueId: 'c5',
      prompt: 'Which diagnostic record contradicts a suspect’s uninterrupted-work alibi?',
      explanation: 'Maya claimed continuous North Wing testing from 5:10–5:50 PM, yet her diagnostic card skips 5:24–5:37 PM — directly wrapping the 5:28–5:34 PM mute of Archive Sensor #12.',
    },
    keyEvidenceIds: ['c1', 'c2', 'c5'],
    culpritId: 's3',
    hints: [
      'Don’t be fooled by the curator’s phone pause, Nora’s chalk at 3:10 PM, or the paper conservator — check the hidden details.',
      'Who carries silicone impression putty AND owns the engineer’s test key to mute Sensor #12?',
      'Match Maya’s 5:24–5:37 PM diagnostic gap with the 5:28–5:34 PM mute and the silicone putty flake.',
    ],
    reasoningOptions: [
      {
        id: 'r1',
        text: 'Nora’s slate-grey chalk on the door handle proves she swapped the blueprint inside Drawer #4.',
        isCorrect: false,
      },
      {
        id: 'r2',
        text: 'Kiran works with rare paper daily, so he must have substituted the blueprint during Room 2B humidification.',
        isCorrect: false,
      },
      {
        id: 'r3',
        text: 'Only Maya carried silicone putty (found in the keyhole) and an engineer’s test key that muted Sensor #12 from 5:28–5:34 PM — right inside her unexplained 5:24–5:37 PM diagnostic gap.',
        isCorrect: true,
      },
    ],
    solutionSummary:
      'Board call logs, Room 2B humidity, basement CCTV, and the 3:10 PM maintenance sheet clear the other four suspects. Only Maya Lindstrom had silicone putty for duplicating the key, an engineer’s test override to mute Sensor #12 from 5:28–5:34 PM, and a matching gap in her diagnostic log.',
  },
];

export function getCasesByDifficulty(difficulty) {
  return CASES.filter((c) => c.difficulty === difficulty);
}

export function getCaseById(id) {
  if (id === TUTORIAL_CASE.id) return TUTORIAL_CASE;
  return CASES.find((c) => c.id === id) || CASES[0];
}

export function evaluateClueComparison(caseObj, clueAId, clueBId) {
  if (!caseObj || !clueAId || !clueBId || clueAId === clueBId) {
    return { status: 'invalid', message: 'Select two different pieces of evidence to compare.' };
  }
  const pairMatch = (caseObj.connectionPairs || []).some(
    ([a, b]) => (a === clueAId && b === clueBId) || (a === clueBId && b === clueAId)
  );
  const isDirectCompare =
    caseObj.comparisonPair &&
    ((caseObj.comparisonPair[0] === clueAId && caseObj.comparisonPair[1] === clueBId) ||
      (caseObj.comparisonPair[0] === clueBId && caseObj.comparisonPair[1] === clueAId));

  const clueA = caseObj.clues.find((c) => c.id === clueAId);
  const clueB = caseObj.clues.find((c) => c.id === clueBId);

  if (isDirectCompare) {
    return {
      status: 'match',
      label: 'Direct Match Found',
      message: `${clueA.title} and ${clueB.title} directly reinforce one another and expose the key physical link.`,
    };
  }
  if (pairMatch) {
    return {
      status: 'connected',
      label: 'Strong Connection',
      message: `${clueA.title} connects directly with ${clueB.title}. Pin and link them on the Investigation Board!`,
    };
  }
  if (clueA?.isKey && clueB?.isKey) {
    return {
      status: 'related',
      label: 'Both Relevant',
      message: 'Both clues are important to the final accusation, even though they cover separate aspects of the case.',
    };
  }
  return {
    status: 'unrelated',
    label: 'No Direct Link',
    message: 'These two items do not directly connect or contradict each other. Try inspecting other clues or comparing against an alibi.',
  };
}

export function calculateCaseScore({
  puzzleBonusEarned,
  culpritCorrect,
  correctEvidenceCount,
  totalKeyEvidence,
  falseEvidenceCount,
  reasoningCorrect,
  wrongAttempts,
  hintsUsed,
}) {
  const puzzlePts = puzzleBonusEarned ? 20 : 0;
  const culpritPts = culpritCorrect ? 40 : 0;
  const evidenceRatio = totalKeyEvidence > 0 ? correctEvidenceCount / totalKeyEvidence : 0;
  const evidencePts = Math.max(0, Math.round(evidenceRatio * 25) - falseEvidenceCount * 4);
  const reasoningPts = reasoningCorrect ? 15 : 0;
  const attemptPenalty = Math.max(0, wrongAttempts) * 8;
  const hintPenalty = Math.max(0, hintsUsed) * 5;

  return Math.max(
    0,
    Math.min(100, puzzlePts + culpritPts + evidencePts + reasoningPts - attemptPenalty - hintPenalty)
  );
}

/* ==========================================================================
   Per-User Local Progress Persistence
   ========================================================================== */
const STORAGE_PREFIX = 'mindquest_detectives_case_v1_';

function getStorageKey(user) {
  const id = user?.id || 'guest';
  return `${STORAGE_PREFIX}${id}`;
}

export function loadDetectiveStats(user) {
  try {
    const raw = window.localStorage.getItem(getStorageKey(user));
    if (!raw) return { completedCases: {}, attempts: 0, bestScore: 0 };
    const parsed = JSON.parse(raw);
    return {
      completedCases: parsed?.completedCases || {},
      attempts: parsed?.attempts || 0,
      bestScore: parsed?.bestScore || 0,
    };
  } catch {
    return { completedCases: {}, attempts: 0, bestScore: 0 };
  }
}

export function saveDetectiveResult(user, result) {
  const current = loadDetectiveStats(user);
  const prevCase = current.completedCases[result.caseId];
  const updated = {
    attempts: current.attempts + 1,
    bestScore: Math.max(current.bestScore, result.score),
    completedCases: {
      ...current.completedCases,
      [result.caseId]: {
        caseId: result.caseId,
        difficulty: result.difficulty,
        bestScore: Math.max(prevCase?.bestScore || 0, result.score),
        solved: Boolean(prevCase?.solved || result.caseSolved),
        lastPlayedAt: result.completedAt,
      },
    },
  };
  try {
    window.localStorage.setItem(getStorageKey(user), JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors cleanly
  }
  return updated;
}
