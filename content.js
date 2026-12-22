/* Everything written on the site lives here. Edit this file, save, refresh.
   art is a picture in the art folder: panel-<name>.webp */
window.CONTENT = {
  name: ['Eshaan', 'Nair'],
  // the story: one line for each world he steps into
  story: {
    about: 'First world. The sun is already up.',
    work: 'Second world. It never closes.',
    skills: 'Third world. Held together with tape.',
    contact: 'Last gate. He heard you coming.'
  },
  about: {
    title: 'The one who walks',
    text: [
      'I make websites, games and pictures, and I like it best when they are the same thing.',
      'I start with a drawing, work out how it should move, then write the code that makes it do that.'
    ],
    shout: 'No templates. No shortcuts.'
  },
  workTitle: 'Four battles so far',
  workNote: 'These four are sample projects. Swap in your own in content.js.',
  // add note: '...' to a project for a handwritten line about why you made it
  work: [
    { title: 'Paper koi', kind: 'Illustrated shop', text: 'A print shop where every product swims into place.', tools: 'Design, SVG, JavaScript', link: '#', art: 'wave' },
    { title: 'Rooftop radio', kind: 'Music player', text: 'A late-night player whose skyline lights up with the beat.', tools: 'Web audio, canvas', link: '#', art: 'city' },
    { title: 'Cut bamboo', kind: 'Browser game', text: 'One button, one blade. Strike on the exact frame.', tools: 'Game design, TypeScript', link: '#', art: 'bamboo' },
    { title: 'Night market', kind: 'Event site', text: 'A festival guide you explore stall by stall.', tools: 'Interface design, React', link: '#', art: 'dusk' }
  ],
  skillsTitle: 'What I carry',
  skills: [
    { name: 'Design', items: 'Interfaces, layout, type, colour' },
    { name: 'Illustration', items: 'Ink, character, comic panels' },
    { name: 'Motion', items: 'Walk cycles, transitions, scroll' },
    { name: 'Code', items: 'HTML, CSS, JavaScript, canvas' }
  ],
  contact: {
    title: 'Our paths cross here',
    text: 'Have something that needs making? Tell me about it.',
    email: 'hello@example.com',
    links: [{ label: 'GitHub', url: 'https://github.com/' }, { label: 'LinkedIn', url: 'https://www.linkedin.com/' }]
  }
};
