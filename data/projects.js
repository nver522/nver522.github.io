/* =====================================================================
   PROJECTS
   ---------------------------------------------------------------------
   Every project on the site comes from this list, in this order.

   To add a project:
     1. Copy one whole { ... } block below (from its opening { to its
        closing },) and paste it where you want it in the list.
     2. Change the text. Give it a new, unique "slug" (lowercase,
        dashes, no spaces) — it's used for the page anchor and the
        media folder name.
     3. Put its media in  media/<slug>/  (see README.md).

   Field guide:
     slug         unique id, also the media folder name
     title        project name
     description  one line (same as the GitHub repo description)
     summary      a sentence or two on what you can do in the program
     highlights   main features and algorithms (one or two lines each)
     links        [] for none, or e.g.
                  [{ label: "Source", url: "https://github.com/..." },
                   { label: "Download", url: "https://..." }]
     aspect       width / height of the app window, e.g. "3 / 2".
                  Used to size the video and screenshots.
     video        src = the .mp4, poster = image shown before playing
     screenshots  2–3 images. "alt" describes the image for people
                  using screen readers — update it if your screenshot
                  shows something different.

   Missing media files show up on the site as clearly marked
   PLACEHOLDER boxes, so you can see exactly what still needs adding.
   ===================================================================== */

window.PROJECTS = [
  {
    slug: "multiplayer-minesweeper",
    title: "Multiplayer Minesweeper",
    description: "Co-op Minesweeper made in C# with raylib and Riptide",
    summary: "Play Minesweeper with friends on the same board. One player hosts, others join, and everyone can see each other's cursors.",
    highlights: [
      "Host-authoritative networking: the host's game holds the real board, and a relay server forwards clicks and board updates between players.",
      "Clicks and flags are sent as reliable messages; cursor positions stream as unreliable ones.",
      "Late joiners get the full board state and drop into the game in progress.",
    ],
    links: [{ label: "Source", url: "https://github.com/nver522/Multiplayer-Minesweeper" }],
    aspect: "3 / 2",
    video: {
      src: "media/multiplayer-minesweeper/demo.mp4",
      poster: "media/multiplayer-minesweeper/poster.webp",
    },
    screenshots: [
      {
        src: "media/multiplayer-minesweeper/shot-1.webp",
        alt: "A three-player co-op game in progress: most of the board cleared, flags placed, and the other two players' cursors shown as small black squares.",
      },
      {
        src: "media/multiplayer-minesweeper/shot-2.webp",
        alt: "The game options screen, with fields for board width, height, mine count, server hostname and passwords.",
      },
      {
        src: "media/multiplayer-minesweeper/shot-3.webp",
        alt: "The waiting lobby, showing the player count and board settings before the host starts the game.",
      },
    ],
  },

  {
    slug: "physics-engine",
    title: "Physics Engine",
    description: "2D rigid-body physics engine made with C and Raylib",
    summary: "Drag shapes around with the mouse and knock them into each other.",
    highlights: [
      "Collision detection between convex polygons using the Separating Axis Theorem.",
      "Impulse-based collision response at the contact point, using each shape's center of mass and moment of inertia, so off-center hits make shapes spin.",
    ],
    links: [{ label: "Source", url: "https://github.com/nver522/Simple-Physics-Engine" }],
    aspect: "4 / 3",
    video: {
      src: "media/physics-engine/demo.mp4",
      poster: "media/physics-engine/poster.webp",
    },
    screenshots: [
      {
        src: "media/physics-engine/shot-1.webp",
        alt: "A square being dragged by its corner with the mouse (the white line), rotating as it swings, next to a six-sided convex shape.",
      },
      {
        src: "media/physics-engine/shot-2.webp",
        alt: "The spatial-partitioning debug grid, with the cells each shape occupies highlighted.",
      },
      {
        src: "media/physics-engine/shot-3.webp",
        alt: "Just after the square hits the six-sided shape off-center: the shape spins away, with center-of-mass markers on both bodies.",
      },
    ],
  },

  {
    slug: "sand-simulation",
    title: "Sand Simulation",
    description: "Falling-sand sandbox made with C++ and raylib",
    summary: "Place sand, water and walls with the mouse and watch them fall, pile up and flow.",
    highlights: [
      "Cellular automaton: each cell follows a few simple rules every frame. Sand falls and slides diagonally, water spreads sideways, and sand sinks through water.",
    ],
    links: [{ label: "Source", url: "https://github.com/nver522/Sand-Simulation" }],
    aspect: "1 / 1",
    video: {
      src: "media/sand-simulation/demo.mp4",
      poster: "media/sand-simulation/poster.webp",
    },
    screenshots: [
      {
        src: "media/sand-simulation/shot-1.webp",
        alt: "Yellow sand sliding down a zigzag of three straight white ramps on the left and piling up at the bottom.",
      },
      {
        src: "media/sand-simulation/shot-2.webp",
        alt: "A stream of sand being dropped on the right side, building a second pile.",
      },
      {
        src: "media/sand-simulation/shot-3.webp",
        alt: "Blue water being dropped next to the right-hand sand pile and spreading out across the bottom.",
      },
    ],
  },
];
