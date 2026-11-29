/*
 * Gallery content lives here. Event descriptions remain TODO where the old
 * gallery only supplied photo-specific captions. Items in photosNeedingMapping
 * are deliberately excluded from the public gallery until their home/date is
 * confirmed.
 */
window.RARE_GALLERY_DATA = {
  branches: [
    {
      id: 'northern-virginia',
      nameKey: 'gal_branch_nova',
      homes: [
        { id: 'ashleigh-at-lansdowne', name: 'Ashleigh at Lansdowne', events: [] },
        {
          id: 'lansdowne-heights',
          name: 'Lansdowne Heights',
          events: [
            {
              date: '2026-04-19',
              title: 'Painting with Purpose',
              description: 'TODO: Add a shared event description.',
              time: '10:30 AM',
              photos: [
                {
                  src: './workshop-photos/workshop-01.png',
                  alt: 'Resident smiling and holding up a finished animal-themed painting at Lansdowne Heights.',
                  caption: 'Lansdowne Heights · April 19, 2026',
                  description: 'A moment of laughter and shared color as the workshop wrapped with a resident proudly holding their finished painting.',
                  artworkTheme: 'Animal companions and memory-filled color',
                  volunteerActivity: 'Student volunteers guided residents through layered acrylic painting and gentle conversation.',
                  memoryDescription: 'Residents wove personal memories of pets, gardens, and family stories into the work.'
                },
                {
                  src: './workshop-photos/workshop-03.png',
                  alt: 'Two people smiling and holding a finished painting together.',
                  caption: 'Lansdowne Heights · April 19, 2026',
                  description: 'A bright shared moment as two participants celebrated the completed artwork together.',
                  artworkTheme: 'Warm portraits and hand-painted stories',
                  volunteerActivity: 'Students helped residents shape each composition with steady encouragement and attentive listening.',
                  memoryDescription: 'The final pieces reflected familiar faces, cherished routines, and the comfort of being seen.'
                },
                {
                  src: './workshop-photos/workshop-13.png',
                  alt: 'Student volunteer standing beside residents during a painting workshop.',
                  caption: 'Lansdowne Heights · April 19, 2026',
                  description: 'A moment of partnership and creativity captured during a resident-centered workshop.',
                  artworkTheme: 'Shared creative energy and companionship',
                  volunteerActivity: 'Students and residents sat together, exchanging stories while painting side by side.',
                  memoryDescription: 'The finished pieces carried both individual memory and the warmth of shared company.'
                },
                {
                  src: './workshop-photos/workshop-15.png',
                  alt: 'A finished painting that carries personal symbolism and warmth.',
                  caption: 'Lansdowne Heights · April 19, 2026',
                  description: 'A completed piece that feels intimate, luminous, and deeply personal.',
                  artworkTheme: 'Personal symbolism and heartfelt color',
                  volunteerActivity: 'Volunteers helped residents finish each piece with care, patience, and gentle reflection.',
                  memoryDescription: 'The final artwork held the shape of a memory, a story, and a quiet sense of belonging.'
                }
              ]
            },
            {
              date: '2026-04-18',
              title: 'Shoreline Story Circle',
              description: 'TODO: Add a shared event description.',
              time: '1:15 PM',
              photos: [
                {
                  src: './workshop-photos/workshop-06.png',
                  alt: 'Canvas showing a turtle moving along a sandy shoreline toward the water.',
                  caption: 'Lansdowne Heights · April 18, 2026',
                  description: 'A thoughtful shoreline painting made from stories of travel and quiet reflection.',
                  artworkTheme: 'Movement, migration, and the shoreline',
                  volunteerActivity: 'Volunteers encouraged residents to narrate stories while color and line emerged across the page.',
                  memoryDescription: 'The turtle became a symbol of a journey home, carrying personal meanings gently across the work.'
                },
                {
                  src: './workshop-photos/workshop-07.png',
                  alt: 'A shoreline painting with layered color and gentle brushwork.',
                  caption: 'Lansdowne Heights · April 18, 2026',
                  description: 'A softly layered painting that feels like a memory brought into view.',
                  artworkTheme: 'Layered shoreline color and emotional texture',
                  volunteerActivity: 'Students helped residents build color gently, encouraging pauses and reflection during the session.',
                  memoryDescription: 'Residents drew from summers by the water, family trips, and the feeling of breath and light.'
                },
                {
                  src: './workshop-photos/workshop-08.png',
                  alt: 'A colorful beach scene with starfish and figures painted by a resident.',
                  caption: 'Lansdowne Heights · April 18, 2026',
                  description: 'A vivid composition that balances humor, warmth, and personal symbolism.',
                  artworkTheme: 'Shared joy and coastal color',
                  volunteerActivity: 'Volunteers helped residents compose playful scenes filled with texture, movement, and memory.',
                  memoryDescription: 'Figures and sea life were arranged to echo cherished family visits and joyful coastal afternoons.'
                }
              ]
            }
          ]
        },
        { id: 'poets-walk-leesburg', name: "Poet's Walk Leesburg", events: [] },
        {
          id: 'tribute-one-loudoun',
          name: 'Tribute @ One Loudoun',
          formerPartner: true,
          events: [
            {
              date: '2026-04-11',
              title: 'Coastal Memory Workshop',
              description: 'TODO: Add a shared event description.',
              time: '2:00 PM',
              photos: [
                {
                  src: './workshop-photos/workshop-04.png',
                  alt: 'Canvas painting of sea turtles on a beach from Tribute @ One Loudoun.',
                  caption: 'Tribute @ One Loudoun · April 11, 2026',
                  description: 'A coastal landscape painted with quiet reflection and bright, hopeful color.',
                  artworkTheme: 'Sea turtles, shorelines, and calm movement',
                  volunteerActivity: 'Volunteers helped residents translate personal memories of travel and shoreline walks into paint.',
                  memoryDescription: 'Each turtle became a marker of resilience, comfort, and the places residents loved most.'
                },
                {
                  src: './workshop-photos/workshop-05.png',
                  alt: 'Resident-painted beach scene with waves, dunes, and grasses.',
                  caption: 'Tribute @ One Loudoun · April 11, 2026',
                  description: 'A layered beach scene that balances calm, movement, and memory.',
                  artworkTheme: 'Beach memories and gentle horizons',
                  volunteerActivity: 'Volunteers sat beside residents to support each brushstroke and personal memory.',
                  memoryDescription: 'The dunes and grasses carried the feeling of familiar walks, summer evenings, and family stories.'
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'frederick-maryland',
      nameKey: 'gal_branch_frederick',
      homes: [
        { id: 'homewood-living-frederick', name: 'Homewood Living Frederick', events: [] },
        { id: 'pleasant-view-healthcare-center', name: 'Pleasant View Healthcare Center', events: [] },
        { id: 'heartfields-assisted-living-at-frederick', name: 'HeartFields Assisted Living at Frederick', events: [] },
        { id: 'lorien-mt-airy', name: 'Lorien Mt. Airy', events: [] }
      ]
    }
  ],
  photosNeedingMapping: [
    { src: './workshop-photos/workshop-02.png', branch: 'northern-virginia', home: 'TODO: Confirm home', event: { date: null, title: 'TODO', description: 'TODO' }, alt: 'TODO: Add accurate image description.' },
    { src: './workshop-photos/workshop-09.png', branch: 'northern-virginia', home: 'TODO: Confirm home', event: { date: null, title: 'TODO', description: 'TODO' }, alt: 'TODO: Add accurate image description.' },
    { src: './workshop-photos/workshop-10.png', branch: 'northern-virginia', home: 'TODO: Confirm home', event: { date: null, title: 'TODO', description: 'TODO' }, alt: 'TODO: Add accurate image description.' },
    { src: './workshop-photos/workshop-11.png', branch: 'northern-virginia', home: 'TODO: Confirm home', event: { date: null, title: 'TODO', description: 'TODO' }, alt: 'TODO: Add accurate image description.' },
    { src: './workshop-photos/workshop-12.png', branch: 'northern-virginia', home: 'TODO: Confirm home', event: { date: null, title: 'TODO', description: 'TODO' }, alt: 'TODO: Add accurate image description.' },
    { src: './workshop-photos/workshop-14.png', branch: 'northern-virginia', home: 'TODO: Confirm home', event: { date: null, title: 'TODO', description: 'TODO' }, alt: 'TODO: Add accurate image description.' }
  ]
};
